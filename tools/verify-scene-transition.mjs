import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.module.js';
import {AtlasScene} from '../src/scene.js';

// Camera refits during a model fade must preserve the pending visibility target.
for (const progress of [0, .2, .8]) {
  const scene = Object.create(AtlasScene.prototype);
  Object.assign(scene, {
    controls: {target: new Vector3(), enabled: true},
    camera: {position: new Vector3(1, 2, 3), zoom: 1},
    state: {}, span: 200, detailOpacity: progress, bodyOpacity: 1-progress
  });
  const pose = {center: new Vector3(10, 0, 20), dir: new Vector3(1, 1, 1).normalize(), span: 300};
  scene.animate({...pose, detailOpacity: 1, bodyOpacity: 0}, 850);
  scene.animate({...pose, span: 450}, 450);
  scene.animate({...pose, span: 550}, 450);
  assert.equal(scene.tween.to.detailOpacity, 1);
  assert.equal(scene.tween.to.bodyOpacity, 0);
  assert.equal(scene.tween.from.detailOpacity, progress);
  scene.animate({...pose, detailOpacity: 0, bodyOpacity: 1}, 900);
  assert.equal(scene.tween.to.detailOpacity, 0);
  assert.equal(scene.tween.to.bodyOpacity, 1);
}
console.log('PASS: rapid refits retain model fade targets; overview overrides them.');
