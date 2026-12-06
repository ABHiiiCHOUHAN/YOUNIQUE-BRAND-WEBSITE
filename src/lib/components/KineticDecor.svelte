<script>
	import { onMount } from 'svelte';
	import * as THREE from 'three';
	import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
	import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
	import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
	import { BokehShader } from 'three/addons/shaders/BokehShader.js';

	// Fix BokehShader destroying transparent backgrounds
	BokehShader.fragmentShader = BokehShader.fragmentShader.replace('gl_FragColor.a = 1.0;', '');

	let canvasElement;
	let wrapper;

	onMount(() => {
		const isMobileViewport = () => window.innerWidth < 768;
		let mobile = isMobileViewport();

		const scene = new THREE.Scene();

		// Fallback sizing until ResizeObserver kicks in
		const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
		const renderer = new THREE.WebGLRenderer({
			canvas: canvasElement,
			alpha: true,
			antialias: !mobile,
			powerPreference: 'high-performance'
		});

		// Cap pixel ratio to 1 on mobile (avoids BokehPass UV/viewport mismatch and saves GPU fillrate)
		const getTargetDPR = (isMob) => (isMob ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
		renderer.setPixelRatio(getTargetDPR(mobile));
		camera.position.z = 15;

		// Post-processing for Depth of Field (enabled on both desktop and mobile)
		const renderPass = new RenderPass(scene, camera);
		renderPass.clearColor = new THREE.Color(0x000000);
		renderPass.clearAlpha = 0;

		const bokehPass = new BokehPass(scene, camera, {
			focus: 13.0,
			aperture: mobile ? 0.02 : 0.025,
			maxblur: mobile ? 0.016 : 0.02,
			width: window.innerWidth,
			height: window.innerHeight
		});

		const composer = new EffectComposer(renderer);
		composer.addPass(renderPass);
		composer.addPass(bokehPass);

		// Neutral lighting to preserve the exact material hex colors
		const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
		scene.add(ambientLight);

		const mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
		mainLight.position.set(10, 20, 10);
		scene.add(mainLight);

		const fillLight = new THREE.DirectionalLight(0xffffff, 1.0);
		fillLight.position.set(-10, -10, -10);
		scene.add(fillLight);

		// Specific requested color palette (brighter red for visibility)
		const colors = [0xff2d55, 0x7c4dff, 0x00e5ff, 0xffd740, 0xffab40];

		// Lighter standard shader on mobile (no clearcoat pass), physical clearcoat on desktop
		const materials = colors.map((hex) =>
			mobile
				? new THREE.MeshStandardMaterial({
						color: hex,
						roughness: 0.22,
						metalness: 0.1
					})
				: new THREE.MeshPhysicalMaterial({
						color: hex,
						roughness: 0.2,
						metalness: 0.1,
						clearcoat: 0.4,
						clearcoatRoughness: 0.2,
						flatShading: false
					})
		);

		const shapes = [];

		function addShape(object, material, pos, scale = 1, mobileCfg = null) {
			let mesh;
			if (object.isBufferGeometry || object.isGeometry) {
				mesh = new THREE.Mesh(object, material);
			} else {
				mesh = object;
				mesh.traverse((child) => {
					if (child.isMesh) child.material = material;
				});
			}

			mesh.position.set(pos.x, pos.y, pos.z);
			mesh.scale.set(scale, scale, scale);

			mesh.rotation.x = Math.random() * Math.PI;
			mesh.rotation.y = Math.random() * Math.PI;

			// Slight organic jitter within safe perimeter bounds so mobile never looks lined up
			const jitteredCfg = mobileCfg
				? {
						nx: mobileCfg.nx + (Math.random() - 0.5) * 0.12,
						ny: mobileCfg.ny + (Math.random() - 0.5) * 0.06,
						z: mobileCfg.z,
						scale: mobileCfg.scale
					}
				: null;

			mesh.userData = {
				rx: (Math.random() - 0.5) * 0.45,
				ry: (Math.random() - 0.5) * 0.45,
				rz: (Math.random() - 0.5) * 0.45,
				desktopPos: { ...pos },
				mobileCfg: jitteredCfg,
				baseScale: scale,
				baseX: pos.x,
				baseY: pos.y,
				baseZ: pos.z,
				floatOffset: Math.random() * Math.PI * 2,
				floatSpeed: 0.35 + Math.random() * 0.35,
				driftOffsetX: Math.random() * Math.PI * 2,
				driftSpeedX: 0.25 + Math.random() * 0.3,
				driftOffsetZ: Math.random() * Math.PI * 2,
				driftSpeedZ: 0.22 + Math.random() * 0.28,
				driftAmpX: 0.25 + Math.random() * 0.25,
				driftAmpY: 0.25 + Math.random() * 0.25,
				driftAmpZ: 1.2 + Math.random() * 1.4,
				// Individual rotation boost & unique parallax response
				spinPhase: Math.random() * Math.PI * 2,
				parallaxDir: Math.random() > 0.5 ? 1 : -1
			};

			scene.add(mesh);
			shapes.push(mesh);
		}

		// Adaptive tessellation: fewer segments on mobile (visually identical under Bokeh)
		const knotTubular = mobile ? 64 : 128;
		const knotRadial = mobile ? 14 : 32;
		const capSegs = mobile ? 12 : 32;
		const latheSegs = mobile ? 28 : 64;

		// 1. Infinity Loop/Knot (top-left, sharp hero focal plane on mobile: z = +2.0)
		const infinityGeo = new THREE.TorusKnotGeometry(1.8, 0.55, knotTubular, knotRadial, 2, 3);
		addShape(infinityGeo, materials[0], { x: -16, y: 8, z: -1 }, 1.1, {
			nx: -0.66,
			ny: 0.82,
			z: 2.0,
			scale: 0.58
		});

		// 2. 3D Plus / Crossed Pills (bottom-right, foreground bokeh plane on mobile: z = +5.0)
		const plusGroup = new THREE.Group();
		const capGeo = new THREE.CapsuleGeometry(0.7, 2.8, capSegs, capSegs);
		const cap1 = new THREE.Mesh(capGeo);
		const cap2 = new THREE.Mesh(capGeo);
		cap2.rotation.x = Math.PI / 2;
		const cap3 = new THREE.Mesh(capGeo);
		cap3.rotation.z = Math.PI / 2;
		plusGroup.add(cap1, cap2, cap3);
		addShape(plusGroup, materials[1], { x: 18, y: -8, z: -4 }, 1, {
			nx: 0.72,
			ny: -0.74,
			z: 5.0,
			scale: 0.44
		});

		// 3. Fluid Blob / Dense Knot (mid-bottom-left, deep background plane on mobile: z = -10.0)
		const blobGeo = new THREE.TorusKnotGeometry(1.5, 0.9, knotTubular, knotRadial, 3, 2);
		addShape(blobGeo, materials[2], { x: -20, y: -10, z: -6 }, 1, {
			nx: -0.8,
			ny: -0.66,
			z: -10.0,
			scale: 0.72
		});

		// 4. Coil / Spring (deep bottom-center-left, midground plane on mobile: z = -2.5)
		const springGeo = new THREE.TorusKnotGeometry(
			1.5,
			0.4,
			mobile ? 96 : 200,
			knotRadial,
			1,
			10
		);
		addShape(springGeo, materials[4], { x: -5, y: -16, z: -3 }, 1, {
			nx: -0.18,
			ny: -0.89,
			z: -2.5,
			scale: 0.52
		});

		// 5. Extruded Flower / Gear-like (upper-right, far background bokeh plane on mobile: z = -14.0)
		const flowerGroup = new THREE.Group();
		const petalGeo = new THREE.CapsuleGeometry(0.5, 2.5, mobile ? 8 : 16, mobile ? 10 : 16);
		for (let i = 0; i < 6; i++) {
			const petal = new THREE.Mesh(petalGeo);
			petal.rotation.z = (Math.PI / 3) * i;
			flowerGroup.add(petal);
		}
		const center = new THREE.Mesh(new THREE.SphereGeometry(0.8, capSegs, capSegs));
		flowerGroup.add(center);
		addShape(flowerGroup, materials[2], { x: 12, y: 4, z: -8 }, 1, {
			nx: 0.76,
			ny: 0.62,
			z: -14.0,
			scale: 0.82
		});

		// Interactive pointer / touch parallax & fisheye zoom variables
		let targetX = 0;
		let targetY = 0;
		let targetTouchZoom = 1.0;
		let currentTouchZoom = 1.0;
		let touchZoomTimer = null;
		let windowHalfX = window.innerWidth / 2;
		let windowHalfY = window.innerHeight / 2;

		const updateParallaxTarget = (clientX, clientY, isTouch = false) => {
			const factor = isTouch || mobile ? 0.0012 : 0.001;
			targetX = (clientX - windowHalfX) * factor;
			targetY = (clientY - windowHalfY) * factor;
			if (isTouch || mobile) {
				targetTouchZoom = 1.05;
				if (touchZoomTimer) clearTimeout(touchZoomTimer);
				touchZoomTimer = setTimeout(() => {
					targetTouchZoom = 1.0;
				}, 650);
			}
		};

		const onPointerDown = (e) => {
			updateParallaxTarget(e.clientX, e.clientY, e.pointerType === 'touch');
		};

		const onPointerMove = (e) => {
			updateParallaxTarget(e.clientX, e.clientY, e.pointerType === 'touch');
		};

		const onTouchStart = (e) => {
			const t = e.touches?.[0];
			if (t) updateParallaxTarget(t.clientX, t.clientY, true);
		};

		const onTouchMove = (e) => {
			const t = e.touches?.[0];
			if (t) updateParallaxTarget(t.clientX, t.clientY, true);
		};

		window.addEventListener('pointerdown', onPointerDown, { passive: true });
		window.addEventListener('pointermove', onPointerMove, { passive: true });
		window.addEventListener('touchstart', onTouchStart, { passive: true });
		window.addEventListener('touchmove', onTouchMove, { passive: true });

		function updateSize(width, height) {
			if (!width || !height) return;
			mobile = isMobileViewport();
			const dpr = getTargetDPR(mobile);
			renderer.setPixelRatio(dpr);
			renderer.setSize(width, height);
			composer.setSize(width, height);

			camera.aspect = width / height;
			camera.updateProjectionMatrix();

			// Position shapes across distinct Z-depth planes on portrait/mobile
			const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
			const isPortrait = camera.aspect < 1;

			for (let i = 0; i < shapes.length; i++) {
				const mesh = shapes[i];
				const { desktopPos, mobileCfg, baseScale } = mesh.userData;

				if (isPortrait && mobileCfg) {
					const s = baseScale * mobileCfg.scale;
					mesh.scale.set(s, s, s);
					const dist = camera.position.z - mobileCfg.z;
					const visHalfH = dist * tanHalfFov;
					const visHalfW = visHalfH * camera.aspect;
					mesh.position.set(mobileCfg.nx * visHalfW, mobileCfg.ny * visHalfH, mobileCfg.z);
					mesh.userData.baseX = mesh.position.x;
					mesh.userData.baseY = mesh.position.y;
					mesh.userData.baseZ = mobileCfg.z;
				} else {
					mesh.scale.set(baseScale, baseScale, baseScale);
					mesh.position.set(desktopPos.x, desktopPos.y, desktopPos.z);
					mesh.userData.baseX = desktopPos.x;
					mesh.userData.baseY = desktopPos.y;
					mesh.userData.baseZ = desktopPos.z;
				}
			}

			if (bokehPass.uniforms?.aspect) {
				bokehPass.uniforms.aspect.value = camera.aspect;
			}
			if (bokehPass.uniforms?.aperture) {
				bokehPass.uniforms.aperture.value = mobile ? 0.022 : 0.025;
			}
			if (bokehPass.uniforms?.maxblur) {
				bokehPass.uniforms.maxblur.value = mobile ? 0.018 : 0.02;
			}

			windowHalfX = window.innerWidth / 2;
			windowHalfY = window.innerHeight / 2;
		}

		const resizeObserver = new ResizeObserver((entries) => {
			for (const entry of entries) {
				updateSize(entry.contentRect.width, entry.contentRect.height);
			}
		});

		if (wrapper) {
			resizeObserver.observe(wrapper);
			const rect = wrapper.getBoundingClientRect();
			updateSize(rect.width, rect.height);
		}

		// Pause rendering when hero is scrolled out of view or tab is hidden
		let isVisible = true;
		let isTabActive = !document.hidden;
		let animationFrameId = null;
		let isDestroyed = false;
		let lastFrameTime = performance.now();
		let elapsed = 0;

		const intersectionObserver = new IntersectionObserver(
			(entries) => {
				isVisible = entries[0]?.isIntersecting ?? true;
				if (isVisible && isTabActive && !animationFrameId && !isDestroyed) {
					lastFrameTime = performance.now();
					animationFrameId = requestAnimationFrame(animate);
				}
			},
			{ threshold: 0.01 }
		);
		if (wrapper) intersectionObserver.observe(wrapper);

		const onVisibilityChange = () => {
			isTabActive = !document.hidden;
			if (isVisible && isTabActive && !animationFrameId && !isDestroyed) {
				lastFrameTime = performance.now();
				animationFrameId = requestAnimationFrame(animate);
			}
		};
		document.addEventListener('visibilitychange', onVisibilityChange);

		function animate(now) {
			if (isDestroyed || !isVisible || !isTabActive) {
				animationFrameId = null;
				return;
			}
			animationFrameId = requestAnimationFrame(animate);

			const rawDeltaMs = now - lastFrameTime;
			const dt = Math.min(rawDeltaMs / 1000, 0.05);
			lastFrameTime = now;
			elapsed += dt;

			// Frame-rate independent smooth exponential damping (silky 60fps on both mobile & PC)
			const rotSmooth = 1 - Math.exp(-1.5 * dt);
			const zoomSmooth = 1 - Math.exp(-2.2 * dt);
			scene.rotation.y += rotSmooth * (targetX - scene.rotation.y);
			scene.rotation.x += rotSmooth * (targetY - scene.rotation.x);
			currentTouchZoom += zoomSmooth * (targetTouchZoom - currentTouchZoom);

			const currentScrollY = window.scrollY || 0;
			const targetScale = (1 + Math.max(0, currentScrollY) * 0.001) * currentTouchZoom;
			scene.scale.set(targetScale, targetScale, targetScale);

			for (let i = 0; i < shapes.length; i++) {
				const mesh = shapes[i];
				const ud = mesh.userData;
				mesh.rotation.x += ud.rx * dt;
				mesh.rotation.y += ud.ry * dt;
				mesh.rotation.z += ud.rz * dt;

				if (mobile) {
					// True 3D depth parallax: foreground elements (smaller camera distance) shift more than deep background
					const depthRatio = 15 / Math.max(6, camera.position.z - ud.baseZ);
					const touchOffsetX = scene.rotation.y * 2.6 * depthRatio * ud.parallaxDir;
					const touchOffsetY = -scene.rotation.x * 2.0 * depthRatio * ud.parallaxDir;

					mesh.position.x =
						ud.baseX +
						Math.cos(elapsed * ud.driftSpeedX + ud.driftOffsetX) * ud.driftAmpX +
						touchOffsetX;
					mesh.position.y =
						ud.baseY +
						Math.sin(elapsed * ud.floatSpeed + ud.floatOffset) * ud.driftAmpY +
						touchOffsetY;
					// Gentle Z-axis breathing moves each element through the Bokeh focal plane
					mesh.position.z =
						ud.baseZ + Math.sin(elapsed * ud.driftSpeedZ + ud.driftOffsetZ) * ud.driftAmpZ;
				} else {
					mesh.position.x =
						ud.baseX + Math.cos(elapsed * ud.driftSpeedX + ud.driftOffsetX) * ud.driftAmpX;
					mesh.position.y =
						ud.baseY + Math.sin(elapsed * ud.floatSpeed + ud.floatOffset) * ud.driftAmpY;
					mesh.position.z = ud.baseZ;
				}
			}

			composer.render();
		}

		animationFrameId = requestAnimationFrame(animate);

		return () => {
			isDestroyed = true;
			if (animationFrameId) cancelAnimationFrame(animationFrameId);
			if (touchZoomTimer) clearTimeout(touchZoomTimer);
			if (wrapper) {
				resizeObserver.disconnect();
				intersectionObserver.disconnect();
			}
			window.removeEventListener('pointerdown', onPointerDown);
			window.removeEventListener('pointermove', onPointerMove);
			window.removeEventListener('touchstart', onTouchStart);
			window.removeEventListener('touchmove', onTouchMove);
			document.removeEventListener('visibilitychange', onVisibilityChange);
			renderer.dispose();
			renderer.forceContextLoss();
			composer.dispose();
		};
	});
</script>

<div class="doodads-wrapper" bind:this={wrapper}>
	<canvas bind:this={canvasElement}></canvas>
</div>

<style>
	.doodads-wrapper {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
		z-index: 1; /* Behind .hero-void__content (z-index: 10), above .hero-bg (z-index: -1) */
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
		outline: none;
	}

	@media (max-width: 768px) {
		.doodads-wrapper {
			inset: 0;
		}
	}
</style>
