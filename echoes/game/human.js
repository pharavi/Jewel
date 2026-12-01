import { GLTFLoader } from './assets/humans/three/loaders/GLTFLoader.js';

const modelUrl = new URL('./assets/humans/workshop.glb', import.meta.url);
const loader = new GLTFLoader();
let sourceBytes;

export async function createHuman(THREE, role = 'goldsmith') {
  sourceBytes ??= fetch(modelUrl).then(response => {
    if (!response.ok) throw new Error('The character model could not be loaded.');
    return response.arrayBuffer();
  }).catch(error => {
    sourceBytes = undefined;
    throw error;
  });
  // Parse independent skins, bone trees and actions from one cached transfer.
  const model = await loader.parseAsync(await sourceBytes, modelUrl.href);
  const group = model.scene;
  group.name = role;
  const roleName = role.toLowerCase();
  const merchant = /merchant|trader|harbor/.test(roleName);
  group.scale.set(merchant ? 1.07 : 1, merchant ? 0.96 : 1, merchant ? 1.05 : 1);
  group.traverse(part => {
    if (!part.isMesh) return;
    part.castShadow = true;
    part.receiveShadow = true;
    part.frustumCulled = false;
    if (part.material.name === "Merchant head linen") part.visible = merchant;
    if (!merchant) return;
    if (part.material.name === 'Woven sash') part.material.color.setHex(0x9a5a36);
    if (part.material.name === 'Pleated linen') part.material.color.setHex(0xcdb08a);
    if (part.material.name === 'Skin') part.material.color.setHex(0xf2ddc8);
  });
  const mixer = new THREE.AnimationMixer(group);
  const actions = new Map(model.animations.map(clip => [clip.name, mixer.clipAction(clip)]));
  let current, previous;
  group.userData.animate = (timeSeconds, motion = 'idle') => {
    const action = actions.get(motion) || actions.get('idle');
    if (action !== current) {
      current?.fadeOut(0.18);
      action.reset().fadeIn(current ? 0.18 : 0).play();
      current = action;
    }
    mixer.update(previous == null ? 0 : Math.max(0, Math.min(.15, timeSeconds - previous)));
    previous = timeSeconds;
  };
  group.userData.animate(0, 'idle');
  return group;
}
