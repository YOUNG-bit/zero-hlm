const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const source = name => readFileSync(join(__dirname, '../site', name), 'utf8');
function namedFunction(file, name) {
  const text = source(file);
  const start = text.indexOf(`function ${name}(`);
  assert.ok(start >= 0);
  let end = text.indexOf('{', start), depth = 1;
  while (depth && ++end < text.length) {
    if (text[end] === '{') depth++;
    if (text[end] === '}') depth--;
  }
  return text.slice(start, end + 1);
}
function geometry(top, height = 200) {
  return {left: 0, right: 300, top, bottom: top + height, width: 300, height};
}

test('a single visible pixel starts playback; fully offscreen and collapsed videos do not', () => {
  const visible = vm.runInNewContext(`(${namedFunction('app.js', 'isAutoplayVisible')})`, {
    innerWidth: 1000, innerHeight: 800,
  });
  for (const [rect, expected] of [
    [geometry(799), true], [geometry(-199), true],
    [geometry(800), false], [geometry(-200), false], [geometry(100, 0), false],
  ]) assert.equal(visible({getBoundingClientRect: () => rect}), expected);
});

test('video scripts start loading even when service worker registration never completes', () => {
  const scripts = [];
  vm.runInNewContext(source('media-bootstrap.js'), {
    window: {isSecureContext: true},
    navigator: {serviceWorker: {register: () => new Promise(() => {})}},
    document: {
      querySelector: () => null,
      createElement: () => ({}),
      body: {append: script => scripts.push(script)},
    },
    console, setTimeout: () => 1,
  });
  assert.equal(scripts.length, 5);
  assert.match(scripts[0].src, /app\.js/);
  assert.ok(scripts.every(script => script.async === false));
});

test('benchmark videos also start on a single visible pixel', () => {
  const visible = vm.runInNewContext(`(${namedFunction('research.js', 'intersectsViewport')})`, {
    innerWidth: 1000, innerHeight: 800,
    getComputedStyle: () => ({display: 'block', visibility: 'visible'}),
  });
  assert.equal(visible({getBoundingClientRect: () => geometry(799)}), true);
  assert.equal(visible({getBoundingClientRect: () => geometry(800)}), false);
});

test('real-world demos start on one visible video pixel and pause after exiting', () => {
  let top = 799, plays = 0, pauses = 0;
  const taskState = {task: {navTaskId: 'task-a'}, inView: false, userPaused: false};
  const video = {getBoundingClientRect: () => geometry(top)};
  const article = {dataset: {taskId: 'task-a'}};
  const context = {
    taskStates: new Map([['task-a', taskState]]), document: {hidden: false},
    activeVideos: () => [video], reduceMotion: {matches: false},
    setActiveTaskNav() {}, requestBatchPlay() {plays++;}, pauseTask() {pauses++;},
    innerWidth: 1000, innerHeight: 800,
  };
  vm.createContext(context);
  vm.runInContext(namedFunction('app.js', 'isAutoplayVisible') + '\n' + namedFunction('deployment.js', 'updateViewport'), context);
  context.updateViewport(article);
  assert.equal(plays, 1);
  top = 800;
  context.updateViewport(article);
  assert.equal(pauses, 1);
});

test('method and dataset autoplay remain enabled when decorative motion is reduced', async () => {
  let plays = 0;
  const context = {
    methodVideo: {paused: false}, isPagePlayable: () => true,
    reduceMotion: {matches: true}, methodInView: true, methodUserPaused: false,
    methodSeeking: false, methodError: null, safeEnsureAndPlay: async () => {plays++;},
    setMethodToggle() {}, dataLayout: {}, dataUserPaused: false,
    dataPlayableVideos: () => ['visible clip'], playDataTask: async () => {plays++;},
  };
  vm.createContext(context);
  vm.runInContext(namedFunction('app.js', 'playVisibleMethod') + '\n' + namedFunction('app.js', 'playVisibleData'), context);
  context.playVisibleMethod();
  await context.playVisibleData();
  assert.equal(plays, 2);
});

test('real-world comparison autoplay is not disabled by reduced decorative motion', () => {
  let plays = 0;
  const context = {
    taskStates: new Map([['task-a', {task: {}, inView: false, userPaused: false}]]),
    document: {hidden: false}, activeVideos: () => [{}], isAutoplayVisible: () => true,
    reduceMotion: {matches: true}, setActiveTaskNav() {}, requestBatchPlay() {plays++;}, pauseTask() {},
  };
  vm.createContext(context);
  vm.runInContext(namedFunction('deployment.js', 'updateViewport'), context);
  context.updateViewport({dataset: {taskId: 'task-a'}});
  assert.equal(plays, 1);
});

test('nearby media buffers automatically without reloading an existing source or resetting its seek', () => {
  const prepare = vm.runInNewContext(`(${namedFunction('app.js', 'prepareVideo')})`);
  let loads = 0;
  const video = {
    dataset: {src: 'clip.mp4'}, currentTime: 12, preload: 'none', muted: false, playsInline: false,
    getAttribute() {return this.src;}, load() {loads++;},
  };
  prepare(video);
  prepare(video);
  assert.equal(loads, 1);
  assert.equal(video.currentTime, 12);
  assert.equal(video.preload, 'auto');
  assert.equal(video.muted, true);
  assert.equal(video.playsInline, true);
  assert.equal(video.src, 'clip.mp4');
  prepare(null);
  prepare({dataset: {}});
});
