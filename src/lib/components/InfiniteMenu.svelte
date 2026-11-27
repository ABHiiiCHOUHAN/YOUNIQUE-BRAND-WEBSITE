<script>
	import { onMount, onDestroy } from 'svelte';
	import { fade } from 'svelte/transition';
	import * as THREE from 'three';
	import { gsap } from 'gsap';

	let { items = [] } = $props();

	let container;
	let scene, camera, renderer, group;
	let isMoving = false;
	let mousePosition = new THREE.Vector2();
	let raycaster = new THREE.Raycaster();

	// Interactive State
	const DRAG_THRESHOLD = 8;
	const HOLD_DURATION_MS = 280;

	let holdTimer;
	let focusedObject = $state(null);
	let focusedData = $state(null);
	let focusScreenX = $state(0);
	let focusScreenY = $state(0);
	let focusProjected = $state(false);
	const projVec = new THREE.Vector3();
	let isDragging = false;
	let activePointerId = null;
	let lastClientX = 0;
	let lastClientY = 0;
	let totalDragDist = 0;
	let openedByHold = false;
	let wasFocusedOnDown = false;
	let dragVelocity = $state(0);
	let time = 0; // for wobble

	let radius = 10;
	let baseScale = 3;
	let itemCount = $derived(items.length || 20);
	let animationFrameId;
	let isDestroyed = false;

	onMount(() => {
		init();
		animate();
		window.addEventListener('resize', handleResize);
	});

	onDestroy(() => {
		isDestroyed = true;
		if (animationFrameId) cancelAnimationFrame(animationFrameId);
		if (renderer) {
			renderer.dispose();
			renderer.forceContextLoss();
		}
		window.removeEventListener('resize', handleResize);
		clearTimeout(holdTimer);
	});

	function init() {
		const isMobile = window.innerWidth < 768;
		if (isMobile) {
			radius = 4.8;
			baseScale = 1.75;
		} else {
			radius = 10;
			baseScale = 3;
		}

		scene = new THREE.Scene();
		camera = new THREE.PerspectiveCamera(
			45,
			container.clientWidth / container.clientHeight,
			0.1,
			1000
		);
		camera.position.z = isMobile ? 30 : 25;

		renderer = new THREE.WebGLRenderer({
			antialias: true,
			alpha: true,
			powerPreference: 'high-performance'
		});
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
		renderer.setSize(container.clientWidth, container.clientHeight);
		renderer.domElement.style.touchAction = 'none';
		container.appendChild(renderer.domElement);

		group = new THREE.Group();
		scene.add(group);

		const phi = Math.PI * (3 - Math.sqrt(5));

		items.forEach((item, i) => {
			const y = 1 - (i / Math.max(1, itemCount - 1)) * 2;
			const r = Math.sqrt(1 - y * y);
			const theta = phi * i;

			const x = Math.cos(theta) * r;
			const z = Math.sin(theta) * r;

			const loader = new THREE.TextureLoader();
			const texturePath = item.image || item.url || item;
			const texture = loader.load(texturePath);

			const material = new THREE.SpriteMaterial({
				map: texture,
				transparent: true,
				opacity: 0.85
			});

			const sprite = new THREE.Sprite(material);
			sprite.position.set(x * radius, y * radius, z * radius);
			sprite.scale.set(baseScale, baseScale, 1);

			sprite.userData = {
				id: i,
				originalPos: sprite.position.clone(),
				data: item,
				inSphere: true
			};

			group.add(sprite);
		});
	}

	function handleResize() {
		if (!container || !camera || !renderer) return;
		const width = container.clientWidth;
		const height = container.clientHeight;

		const isMobile = window.innerWidth < 768;
		radius = isMobile ? 4.8 : 10;
		baseScale = isMobile ? 1.75 : 3;
		camera.position.z = isMobile ? 30 : 25;

		const phi = Math.PI * (3 - Math.sqrt(5));
		group.children.forEach((sprite, i) => {
			if (sprite.userData.inSphere) {
				const y = 1 - (i / Math.max(1, itemCount - 1)) * 2;
				const r = Math.sqrt(1 - y * y);
				const theta = phi * i;
				const x = Math.cos(theta) * r;
				const z = Math.sin(theta) * r;

				sprite.position.set(x * radius, y * radius, z * radius);
				sprite.scale.set(baseScale, baseScale, 1);
				sprite.userData.originalPos = sprite.position.clone();
			}
		});

		camera.aspect = width / height;
		camera.updateProjectionMatrix();
		renderer.setSize(width, height);

		if (focusedObject) {
			const { x, y, z, scale } = getFocusTransform();
			focusedObject.position.set(x, y, z);
			focusedObject.scale.set(scale, scale, 1);
		}
	}

	function getFocusTransform() {
		const aspect = camera ? camera.aspect : window.innerWidth / Math.max(1, window.innerHeight);
		const dist = 12;
		const visH = 2 * Math.tan(THREE.MathUtils.degToRad(45 / 2)) * dist;
		const visW = visH * aspect;
		const scale = Math.min(visW * 0.56, visH * 0.42);
		return {
			x: 0,
			y: visH * 0.1,
			z: camera.position.z - dist,
			scale
		};
	}

	function hitTestSprite(clientX, clientY) {
		if (!container || !camera || !group) return null;
		const rect = container.getBoundingClientRect();
		mousePosition.x = ((clientX - rect.left) / rect.width) * 2 - 1;
		mousePosition.y = -((clientY - rect.top) / rect.height) * 2 + 1;

		raycaster.setFromCamera(mousePosition, camera);
		const intersects = raycaster.intersectObjects(group.children, false);
		return intersects.length > 0 ? intersects[0].object : null;
	}

	function handlePointerDown(e) {
		if (activePointerId !== null && activePointerId !== e.pointerId) return;
		activePointerId = e.pointerId;
		container?.setPointerCapture?.(e.pointerId);

		lastClientX = e.clientX;
		lastClientY = e.clientY;
		totalDragDist = 0;
		isDragging = false;
		openedByHold = false;
		clearTimeout(holdTimer);

		if (focusedObject) {
			wasFocusedOnDown = true;
			isMoving = false;
			return;
		}

		wasFocusedOnDown = false;
		isMoving = true;

		const target = hitTestSprite(e.clientX, e.clientY);
		if (target) {
			holdTimer = setTimeout(() => {
				if (!isDragging && !focusedObject) {
					openedByHold = true;
					isMoving = false;
					focusOnItem(target);
				}
			}, HOLD_DURATION_MS);
		}
	}

	function handlePointerMove(e) {
		if (e.pointerId !== activePointerId) return;
		if (!isMoving || focusedObject) return;

		const dx = e.clientX - lastClientX;
		const dy = e.clientY - lastClientY;
		lastClientX = e.clientX;
		lastClientY = e.clientY;

		totalDragDist += Math.hypot(dx, dy);
		if (totalDragDist > DRAG_THRESHOLD) {
			isDragging = true;
			clearTimeout(holdTimer);

			targetX += dx;
			targetY += dy;
			dragVelocity = Math.sqrt(targetX * targetX + targetY * targetY) * 0.05;
		}
	}

	function handlePointerUp(e) {
		if (e.pointerId !== activePointerId) return;
		activePointerId = null;
		container?.releasePointerCapture?.(e.pointerId);

		clearTimeout(holdTimer);
		isMoving = false;
		targetX = 0;
		targetY = 0;

		if (wasFocusedOnDown) {
			if (!isDragging && focusedObject) {
				resetFocus();
			}
			wasFocusedOnDown = false;
			return;
		}

		if (openedByHold) {
			openedByHold = false;
			return;
		}

		// Clean single click / tap (not a drag)
		if (!isDragging && !focusedObject) {
			const target = hitTestSprite(e.clientX, e.clientY);
			if (target) {
				focusOnItem(target);
			}
		}
	}

	function handlePointerCancel(e) {
		if (e.pointerId !== activePointerId) return;
		activePointerId = null;
		clearTimeout(holdTimer);
		isMoving = false;
		isDragging = false;
		wasFocusedOnDown = false;
		openedByHold = false;
		targetX = 0;
		targetY = 0;
	}

	function handleWindowKeydown(e) {
		if (e.key === 'Escape' && focusedObject) {
			resetFocus();
		}
	}

	function focusOnItem(sprite) {
		focusedObject = sprite;
		focusedData = sprite.userData.data;

		const worldPos = new THREE.Vector3();
		sprite.getWorldPosition(worldPos);
		group.remove(sprite);
		scene.add(sprite);
		sprite.position.copy(worldPos);
		sprite.userData.inSphere = false;

		group.children.forEach((child) => {
			gsap.killTweensOf(child.material);
			gsap.to(child.material, { opacity: 0.05, duration: 0.6 });
		});

		const { x, y, z, scale } = getFocusTransform();

		gsap.killTweensOf(sprite.position);
		gsap.killTweensOf(sprite.scale);

		gsap.to(sprite.position, {
			x,
			y,
			z,
			duration: 0.85,
			ease: 'power3.out'
		});

		gsap.to(sprite.scale, {
			x: scale,
			y: scale,
			duration: 0.85,
			ease: 'power3.out'
		});

		gsap.to(sprite.material, { opacity: 1, duration: 0.4 });
	}

	function resetFocus() {
		if (!focusedObject) return;

		const sprite = focusedObject;
		focusedObject = null;
		focusedData = null;

		group.attach(sprite);
		sprite.userData.inSphere = true;

		gsap.killTweensOf(sprite.position);
		gsap.killTweensOf(sprite.scale);

		gsap.to(sprite.position, {
			x: sprite.userData.originalPos.x,
			y: sprite.userData.originalPos.y,
			z: sprite.userData.originalPos.z,
			duration: 0.9,
			ease: 'power3.inOut'
		});

		gsap.to(sprite.scale, {
			x: baseScale,
			y: baseScale,
			duration: 0.9,
			ease: 'power3.inOut'
		});
	}

	let targetX = 0,
		targetY = 0;
	let smoothX = 0,
		smoothY = 0;

	function animate() {
		if (isDestroyed) return;
		animationFrameId = requestAnimationFrame(animate);
		time += 0.01;

		smoothX += (targetX - smoothX) * 0.1;
		smoothY += (targetY - smoothY) * 0.1;

		if (Math.abs(smoothX) > 0.01 || Math.abs(smoothY) > 0.01) {
			const axis = new THREE.Vector3(smoothY, smoothX, 0).normalize();
			const angle = Math.sqrt(smoothX * smoothX + smoothY * smoothY) * 0.005;
			group.rotateOnWorldAxis(axis, angle);

			targetX *= 0.8;
			targetY *= 0.8;
		}

		dragVelocity *= 0.95;

		const baseRotation = focusedObject || isMoving ? 0.0005 : 0.002;
		if (!isMoving) {
			group.rotation.y += baseRotation;
		}

		if (focusedObject) {
			focusedObject.position.x += Math.sin(time * 2) * 0.0015;
			focusedObject.position.y += Math.cos(time * 1.5) * 0.0015;

			if (container && camera) {
				projVec.set(
					focusedObject.position.x,
					focusedObject.position.y - focusedObject.scale.y * 0.5,
					focusedObject.position.z
				);
				projVec.project(camera);
				focusScreenX = (projVec.x * 0.5 + 0.5) * container.clientWidth;
				focusScreenY = Math.min(
					container.clientHeight - 130,
					(-projVec.y * 0.5 + 0.5) * container.clientHeight + 14
				);
				focusProjected = true;
			}
		} else if (focusProjected) {
			focusProjected = false;
		}

		const stretchScale = 1 + dragVelocity * 0.1;
		group.scale.set(stretchScale, stretchScale, stretchScale);

		group.children.forEach((child) => {
			if (child.userData.inSphere && !focusedObject) {
				const worldPos = new THREE.Vector3();
				child.getWorldPosition(worldPos);
				const dist = worldPos.distanceTo(camera.position);
				const opacity = THREE.MathUtils.mapLinear(
					dist,
					camera.position.z - radius,
					camera.position.z + radius,
					1,
					0.1
				);
				child.material.opacity = Math.max(0.1, opacity);
			}
		});

		renderer.render(scene, camera);
	}
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div
	bind:this={container}
	class="infinite-menu-container"
	class:has-focus={Boolean(focusedObject)}
	role="region"
	aria-label="Interactive 3D Logo Sphere"
	onpointerdown={handlePointerDown}
	onpointermove={handlePointerMove}
	onpointerup={handlePointerUp}
	onpointercancel={handlePointerCancel}
>
	{#if focusedData && focusProjected}
		<div class="focus-overlay" transition:fade={{ duration: 250 }}>
			<div
				class="focus-details"
				style="left: {focusScreenX}px; top: {focusScreenY}px;"
			>
				<div class="text-group">
					<div class="industry">{focusedData.industry}</div>
					<div class="name">{focusedData.name}</div>
					<div class="type">TYPE: {focusedData.type}</div>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.infinite-menu-container {
		width: 100%;
		height: 100%;
		min-height: 420px;
		cursor: grab;
		position: relative;
		user-select: none;
		background: transparent;
		overflow: hidden;
		touch-action: none;
		-webkit-tap-highlight-color: transparent;
	}

	.infinite-menu-container:active {
		cursor: grabbing;
	}

	.infinite-menu-container.has-focus {
		cursor: zoom-out;
	}

	.focus-overlay {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 20;
	}

	.focus-details {
		position: absolute;
		transform: translateX(-50%);
		text-align: center;
		color: var(--color-3, #393839);
		font-family: var(--font-heading, 'Space Grotesk', system-ui, sans-serif);
		width: max-content;
		max-width: min(420px, calc(100vw - 2rem));
		animation: fadeBlurIn 0.45s cubic-bezier(0.2, 1, 0.3, 1) forwards;
	}

	:global(.logofolio-page) .focus-details {
		color: #fffaf4;
	}

	.text-group {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
	}

	.industry {
		font-family: inherit;
		font-size: clamp(0.68rem, 1.5vw, 0.78rem);
		font-weight: 700;
		letter-spacing: 0.16em;
		opacity: 0.65;
		text-transform: uppercase;
	}

	.name {
		font-family: inherit;
		font-size: clamp(1.75rem, 4.5vw, 2.75rem);
		font-weight: 800;
		letter-spacing: -0.025em;
		line-height: 1.05;
		margin: 0.05rem 0;
	}

	.type {
		font-family: inherit;
		font-size: clamp(0.72rem, 1.5vw, 0.82rem);
		font-weight: 600;
		letter-spacing: 0.14em;
		opacity: 0.65;
		text-transform: uppercase;
	}

	@keyframes fadeBlurIn {
		from {
			opacity: 0;
			filter: blur(8px);
			transform: translate(-50%, 14px);
		}
		to {
			opacity: 1;
			filter: blur(0px);
			transform: translate(-50%, 0);
		}
	}
</style>
