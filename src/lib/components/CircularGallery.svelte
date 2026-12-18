<script>
	import { onMount, onDestroy } from 'svelte';
	import { cubicOut, quintOut } from 'svelte/easing';
	import { Renderer, Camera, Transform, Plane, Mesh, Program, Texture } from 'ogl';

	let {
		items = [],
		bend = 3,
		textColor = '#ffffff',
		borderRadius = 0.05,
		font = 'bold 30px Unbounded',
		scrollSpeed = 2,
		scrollEase = 0.05
	} = $props();

	let container;
	let gallery;
	let focusedItem = $state(null);
	let displayedItem = $state(null);
	let hudVisible = $state(false);
	let hudSwapTimer = null;

	function setHudItem(nextItem) {
		if (hudSwapTimer) {
			clearTimeout(hudSwapTimer);
			hudSwapTimer = null;
		}
		focusedItem = nextItem;
		if (!nextItem) {
			hudVisible = false;
			hudSwapTimer = setTimeout(() => {
				if (!focusedItem) displayedItem = null;
				hudSwapTimer = null;
			}, 150);
			return;
		}
		if (!displayedItem) {
			displayedItem = nextItem;
			hudVisible = true;
			return;
		}
		if (
			(displayedItem.brand || displayedItem.text) === (nextItem.brand || nextItem.text) &&
			displayedItem.story === nextItem.story
		) {
			hudVisible = true;
			return;
		}
		// Exit current HUD completely before mounting next HUD so boxes never stack
		hudVisible = false;
		hudSwapTimer = setTimeout(() => {
			displayedItem = nextItem;
			hudVisible = true;
			hudSwapTimer = null;
		}, 150);
	}

	function handleKeydown(e) {
		if (e.key === 'Escape' && gallery) {
			gallery.clearSelection();
		}
	}

	function kineticIn(node, { delay = 0, duration = 520, x = 0, y = 16 } = {}) {
		return {
			delay,
			duration,
			easing: quintOut,
			css: (t) => {
				const inv = 1 - t;
				return `transform: translate3d(${x * inv}px, ${y * inv}px, 0) scale(${0.96 + 0.04 * t}); opacity: ${Math.min(1, t * 1.45)};`;
			}
		};
	}

	function kineticOut(node, { duration = 200, x = 0, y = -8 } = {}) {
		return {
			duration,
			easing: cubicOut,
			css: (t) => {
				const inv = 1 - t;
				return `transform: translate3d(${x * inv}px, ${y * inv}px, 0); opacity: ${t};`;
			}
		};
	}

	// ── Helpers ──────────────────────────────────────────────────────────────────
	function debounce(func, wait) {
		let timeout;
		return function (...args) {
			clearTimeout(timeout);
			timeout = setTimeout(() => func.apply(this, args), wait);
		};
	}
	function lerp(p1, p2, t) {
		return p1 + (p2 - p1) * t;
	}

	// ── Title overlays ───────────────────────────────────────────────────────────
	function createTextTexture(gl, text, font, color) {
		const canvas = document.createElement('canvas');
		const ctx = canvas.getContext('2d');
		ctx.font = font;
		const w = Math.ceil(ctx.measureText(text).width) + 40;
		const h = Math.ceil(parseInt(font, 10) * 1.5) + 40;
		canvas.width = w;
		canvas.height = h;
		ctx.font = font;
		ctx.fillStyle = color;
		ctx.textBaseline = 'middle';
		ctx.textAlign = 'center';
		ctx.fillText(text, w / 2, h / 2);
		const tex = new Texture(gl, { generateMipmaps: false });
		tex.image = canvas;
		return { texture: tex, width: w, height: h };
	}

	class Title {
		constructor({ gl, plane, text, textColor, font }) {
			const { texture, width, height } = createTextTexture(gl, text, font, textColor);
			const geo = new Plane(gl);
			const prog = new Program(gl, {
				vertex: `attribute vec3 position;attribute vec2 uv;uniform mat4 modelViewMatrix;uniform mat4 projectionMatrix;varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
				fragment: `precision highp float;uniform sampler2D tMap;varying vec2 vUv;void main(){vec4 c=texture2D(tMap,vUv);if(c.a<0.1)discard;gl_FragColor=c;}`,
				uniforms: { tMap: { value: texture } },
				transparent: true
			});
			this.mesh = new Mesh(gl, { geometry: geo, program: prog });
			const aspect = width / height;
			const th = plane.scale.y * 0.12;
			this.mesh.scale.set(th * aspect, th, 1);
			this.mesh.position.y = -plane.scale.y * 0.5 - th * 0.5 - 0.15;
			this.mesh.setParent(plane);
		}
	}

	// ── Media item (one card) ────────────────────────────────────────────────────
	class Media {
		constructor({
			geometry,
			gl,
			image,
			index,
			length,
			scene,
			screen,
			text,
			meta,
			viewport,
			bend,
			textColor,
			borderRadius,
			font
		}) {
			this.extra = 0;
			this.geometry = geometry;
			this.gl = gl;
			this.image = image;
			this.index = index;
			this.length = length;
			this.scene = scene;
			this.screen = screen;
			this.text = text;
			this.viewport = viewport;
			this.bend = bend;
			this.textColor = textColor;
			this.borderRadius = borderRadius;
			this.font = font;
			// State
			this.selected = false;
			this.targetScale = 1;
			this.currentScale = 1;
			this.targetGray = 0;
			this.currentGray = 0;
			this.targetFade = 1;
			this.currentFade = 1;
			this.targetBlur = 0;
			this.currentBlur = 0;
			this.targetBlue = 0;
			this.currentBlue = 0;
			this.currentZ = 0;
			this.currentY = 0;
			this.currentRotZ = 0;
			this.floatPhase = index * 1.37;
			this.data = { image, text, ...(meta || {}) };
			this.createShader();
			this.createMesh();
			new Title({ gl, plane: this.plane, text, textColor, font });
			this.onResize();
		}

		createShader() {
			const texture = new Texture(this.gl, { generateMipmaps: true });
			this.program = new Program(this.gl, {
				depthTest: true,
				depthWrite: true,
				vertex: `
          precision highp float;
          attribute vec3 position; attribute vec2 uv;
          uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix;
          uniform float uTime; uniform float uSpeed;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec3 p = position;
            p.z = (sin(p.x * 4.0 + uTime)*1.5 + cos(p.y * 2.0 + uTime)*1.5) * (0.1 + uSpeed * 0.5);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
				fragment: `
          precision highp float;
          uniform vec2 uImageSizes; uniform vec2 uPlaneSizes;
          uniform sampler2D tMap;
          uniform float uBorderRadius;
          uniform float uGrayscale;
          uniform float uOpacity;
          uniform float uBlur;
          uniform float uBlueTint;
          varying vec2 vUv;

          float roundedBoxSDF(vec2 p, vec2 b, float r) {
            vec2 d = abs(p) - b;
            return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r;
          }

          void main() {
            vec2 ratio = vec2(
              min((uPlaneSizes.x/uPlaneSizes.y)/(uImageSizes.x/uImageSizes.y), 1.0),
              min((uPlaneSizes.y/uPlaneSizes.x)/(uImageSizes.y/uImageSizes.x), 1.0)
            );
            vec2 uv = vec2(vUv.x*ratio.x+(1.0-ratio.x)*0.5, vUv.y*ratio.y+(1.0-ratio.y)*0.5);
            vec4 color = texture2D(tMap, uv);
            if (uBlur > 0.001) {
              float b = uBlur * 0.0045;
              vec4 acc = color * 0.2;
              acc += texture2D(tMap, clamp(uv + vec2( b,  0.0), 0.0, 1.0)) * 0.1;
              acc += texture2D(tMap, clamp(uv + vec2(-b,  0.0), 0.0, 1.0)) * 0.1;
              acc += texture2D(tMap, clamp(uv + vec2(0.0,  b), 0.0, 1.0)) * 0.1;
              acc += texture2D(tMap, clamp(uv + vec2(0.0, -b), 0.0, 1.0)) * 0.1;
              acc += texture2D(tMap, clamp(uv + vec2( b,  b) * 0.7, 0.0, 1.0)) * 0.1;
              acc += texture2D(tMap, clamp(uv + vec2(-b,  b) * 0.7, 0.0, 1.0)) * 0.1;
              acc += texture2D(tMap, clamp(uv + vec2( b, -b) * 0.7, 0.0, 1.0)) * 0.1;
              acc += texture2D(tMap, clamp(uv + vec2(-b, -b) * 0.7, 0.0, 1.0)) * 0.1;
              color = acc;
            }
            // Subtle desaturation + refined cool atmospheric depth tint
            float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            color.rgb = mix(color.rgb, vec3(gray), uGrayscale);
            vec3 blueGrade = color.rgb * vec3(0.84, 0.92, 1.08) + vec3(0.02, 0.06, 0.16);
            color.rgb = mix(color.rgb, blueGrade, uBlueTint);
            // Rounded corners
            float d = roundedBoxSDF(vUv - 0.5, vec2(0.5 - uBorderRadius), uBorderRadius);
            float mask = 1.0 - smoothstep(-0.002, 0.002, d);
            if (mask < 0.05) discard;
            gl_FragColor = vec4(color.rgb, mask * uOpacity);
          }
        `,
				uniforms: {
					tMap: { value: texture },
					uPlaneSizes: { value: [0, 0] },
					uImageSizes: { value: [0, 0] },
					uSpeed: { value: 0 },
					uTime: { value: 100 * Math.random() },
					uBorderRadius: { value: this.borderRadius },
					uGrayscale: { value: 0 },
					uOpacity: { value: 1 },
					uBlur: { value: 0 },
					uBlueTint: { value: 0 }
				},
				transparent: true
			});
			const img = new Image();
			img.crossOrigin = 'anonymous';
			img.src = this.image;
			img.onload = () => {
				texture.image = img;
				this.program.uniforms.uImageSizes.value = [img.naturalWidth, img.naturalHeight];
			};
		}

		createMesh() {
			this.plane = new Mesh(this.gl, { geometry: this.geometry, program: this.program });
			this.plane.setParent(this.scene);
		}

		getWrappedOffset(scrollCurrent) {
			if (!this.widthTotal) return this.x - scrollCurrent;
			const halfTotal = this.widthTotal / 2;
			let rawX = (((this.x - scrollCurrent) % this.widthTotal) + this.widthTotal) % this.widthTotal;
			if (rawX > halfTotal) rawX -= this.widthTotal;
			return rawX;
		}

		update(scroll, direction, anySelected) {
			const rawX = this.getWrappedOffset(scroll.current);
			const H = this.viewport.width / 2;
			const isMobile = this.screen.width < 768;

			// Hide cards outside the visible front arc so the loop never wraps/overlaps in view
			const visibleLimit = H + this.baseScaleX * 1.8;
			if (Math.abs(rawX) > visibleLimit) {
				this.plane.visible = false;
				return;
			}
			this.plane.visible = true;

			let targetY = 0;
			let targetRotZ = 0;

			if (this.bend === 0) {
				this.plane.position.x = rawX;
				targetY = 0;
				targetRotZ = 0;
			} else {
				// True polar circle placement with uniform arc-length spacing
				const B = Math.abs(this.bend);
				const R = isMobile
					? Math.max(this.viewport.width * 2.2, 20)
					: Math.max(H * 2.0, (H * H + B * B) / (2 * B));
				const theta = rawX / R;
				this.plane.position.x = R * Math.sin(theta);
				const arcY = R * (1 - Math.cos(theta));
				if (this.bend > 0) {
					targetY = -arcY;
					targetRotZ = -theta;
				} else {
					targetY = arcY;
					targetRotZ = theta;
				}
			}

			// Subtle floating & refined depth/blur/blue-tint for background cards;
			// keep focused card centered so surrounding blank space holds callouts
			const isBg = anySelected && !this.selected;
			const floatBob = isBg ? Math.sin(this.program.uniforms.uTime.value * 0.65 + this.floatPhase) * 0.14 : 0;
			const desiredY = this.selected ? (isMobile ? 0.15 : 0) : targetY + floatBob;
			this.currentY = lerp(this.currentY, desiredY, 0.09);
			this.plane.position.y = this.currentY;
			this.currentRotZ = lerp(this.currentRotZ, this.selected ? 0 : targetRotZ, 0.09);
			this.plane.rotation.z = this.currentRotZ;

			this.speed = scroll.current - scroll.last;
			this.program.uniforms.uTime.value += 0.035;
			this.program.uniforms.uSpeed.value = this.speed;

			this.targetGray = isBg ? 0.15 : 0;
			this.currentGray = lerp(this.currentGray, this.targetGray, 0.085);
			this.program.uniforms.uGrayscale.value = this.currentGray;

			this.targetBlur = isBg ? 0.28 : 0;
			this.currentBlur = lerp(this.currentBlur, this.targetBlur, 0.085);
			this.program.uniforms.uBlur.value = this.currentBlur;

			this.targetBlue = isBg ? 0.16 : 0;
			this.currentBlue = lerp(this.currentBlue, this.targetBlue, 0.085);
			this.program.uniforms.uBlueTint.value = this.currentBlue;

			this.targetFade = isBg ? 0.76 : 1;
			this.currentFade = lerp(this.currentFade, this.targetFade, 0.085);
			this.program.uniforms.uOpacity.value = this.currentFade;

			const targetZ = anySelected ? (this.selected ? 1.8 : -1.4) : 0;
			this.currentZ = lerp(this.currentZ, targetZ, 0.085);
			this.plane.position.z = this.currentZ;

			const zoomScale = isMobile ? 1.32 : 1.18;
			this.targetScale = this.selected ? zoomScale : isBg ? 0.94 : 1;
			this.currentScale = lerp(this.currentScale, this.targetScale, 0.085);
			this.plane.scale.set(
				this.baseScaleX * this.currentScale,
				this.baseScaleY * this.currentScale,
				1
			);
		}

		onResize({ screen, viewport } = {}) {
			if (screen) this.screen = screen;
			if (viewport) this.viewport = viewport;
			const isMobile = this.screen.width < 768;
			if (isMobile) {
				this.baseScaleX = Math.min(this.viewport.width * 0.48, 5.0);
				this.baseScaleY = this.baseScaleX * (900 / 700);
				this.padding = this.baseScaleX * 0.42;
			} else {
				this.scale = this.screen.height / 1500;
				this.baseScaleY = (this.viewport.height * (900 * this.scale)) / this.screen.height;
				this.baseScaleX = (this.viewport.width * (700 * this.scale)) / this.screen.width;
				this.padding = this.baseScaleX * 0.42;
			}
			this.plane.scale.x = this.baseScaleX;
			this.plane.scale.y = this.baseScaleY;
			this.program.uniforms.uPlaneSizes.value = [this.baseScaleX, this.baseScaleY];
			this.width = this.baseScaleX + this.padding;
			this.widthTotal = this.width * this.length;
			this.x = this.width * this.index;
		}

		// Hit-test: is the normalized click inside this plane?
		hitTest(ndcX, ndcY, camera, viewport) {
			const px = this.plane.position.x;
			const py = this.plane.position.y;
			const hw = (this.baseScaleX * this.currentScale) / 2;
			const hh = (this.baseScaleY * this.currentScale) / 2;
			// Project plane to screen space via camera fov
			const fovY = (camera.fov * Math.PI) / 180;
			const tanHalfFov = Math.tan(fovY / 2);
			const dist = Math.max(1, camera.position.z - this.plane.position.z);
			const ndcPlaneX = px / (tanHalfFov * camera.aspect * dist);
			const ndcPlaneY = py / (tanHalfFov * dist);
			const ndcHW = hw / (tanHalfFov * camera.aspect * dist);
			const ndcHH = hh / (tanHalfFov * dist);
			return Math.abs(ndcX - ndcPlaneX) < ndcHW && Math.abs(ndcY - ndcPlaneY) < ndcHH;
		}
	}

	// ── Main gallery controller ──────────────────────────────────────────────────
	class GalleryInstance {
		constructor(
			container,
			{ items, bend, textColor, borderRadius, font, scrollSpeed, scrollEase, onFocusChange }
		) {
			this.container = container;
			this.scrollSpeed = scrollSpeed;
			this.onFocusChange = onFocusChange;
			this.lastFocusedRef = null;
			this.scroll = { ease: scrollEase, current: 0, target: 0, last: 0 };
			this.selectedIndex = -1;
			this.onCheckDebounce = debounce(this.onCheck.bind(this), 200);
			this.createRenderer();
			this.createCamera();
			this.createScene();
			this.onResize();
			this.createGeometry();
			this.createMedias(items, bend, textColor, borderRadius, font);
			this.update = this.update.bind(this);
			this.update();
			this.addEventListeners();
		}

		createRenderer() {
			this.renderer = new Renderer({
				alpha: true,
				antialias: true,
				dpr: Math.min(window.devicePixelRatio || 1, 2)
			});
			this.gl = this.renderer.gl;
			this.gl.clearColor(0, 0, 0, 0);
			this.container.appendChild(this.gl.canvas);
		}
		createCamera() {
			this.camera = new Camera(this.gl);
			this.camera.fov = 45;
			this.camera.position.z = 20;
		}
		createScene() {
			this.scene = new Transform();
		}
		createGeometry() {
			this.planeGeometry = new Plane(this.gl, { heightSegments: 50, widthSegments: 100 });
		}

		createMedias(items, bend, textColor, borderRadius, font) {
			if (!items || items.length === 0) return;
			this.mediasImages = items.concat(items).concat(items);
			this.medias = this.mediasImages.map(
				(data, index) =>
					new Media({
						geometry: this.planeGeometry,
						gl: this.gl,
						image: data.url || data.image,
						index,
						length: this.mediasImages.length,
						scene: this.scene,
						screen: this.screen,
						text: data.title || data.text || '',
						meta: {
							brand: data.brand || data.title || '',
							story: data.story || '',
							metrics: Array.isArray(data.metrics) ? data.metrics : [],
							impact: data.impact || '',
							num: String((index % items.length) + 1).padStart(2, '0')
						},
						viewport: this.viewport,
						bend,
						textColor,
						borderRadius,
						font
					})
			);
		}

		getClickNDC(e) {
			const rect = this.container.getBoundingClientRect();
			const pt = e.changedTouches ? e.changedTouches[0] : e;
			const x = ((pt.clientX - rect.left) / rect.width) * 2 - 1;
			const y = -((pt.clientY - rect.top) / rect.height) * 2 + 1;
			return { x, y };
		}

		clearSelection() {
			this.isZoomMode = false;
			this.userScrolledWhileZoomed = false;
			this.selectedRealIdx = -1;
			if (this.medias) {
				this.medias.forEach((m) => {
					m.selected = false;
				});
			}
			if (this.lastFocusedRef !== null) {
				this.lastFocusedRef = null;
				this.onFocusChange?.(null);
			}
		}

		onTouchDown(e) {
			if (e.type === 'touchstart') {
				this.lastTouchTime = performance.now();
			} else if (performance.now() - (this.lastTouchTime || 0) < 600) {
				return;
			}
			this.isDown = true;
			this.scroll.position = this.scroll.current;
			this.start = e.touches ? e.touches[0].clientX : e.clientX;
			this.startY = e.touches ? e.touches[0].clientY : e.clientY;
			this.isDragging = false;
		}
		onTouchMove(e) {
			if (!this.isDown) return;
			const x = e.touches ? e.touches[0].clientX : e.clientX;
			const y = e.touches ? e.touches[0].clientY : e.clientY;
			const dx = Math.abs(x - this.start);
			const dy = Math.abs(y - this.startY);
			if (dx > 5 || dy > 5) this.isDragging = true;
			if (this.isDragging) {
				this.scroll.target = this.scroll.position + (this.start - x) * (this.scrollSpeed * 0.025);
				if (this.isZoomMode) this.userScrolledWhileZoomed = true;
			}
		}
		onTouchUp(e) {
			if (e?.type === 'touchend') {
				this.lastTouchTime = performance.now();
			} else if (e?.type === 'mouseup' && performance.now() - (this.lastTouchTime || 0) < 600) {
				return;
			}
			if (!this.isDown) return;
			let didClickSelect = false;
			if (!this.isDragging && e) {
				// It's a click — check hit test
				const { x, y } = this.getClickNDC(e);
				let hitIdx = -1;
				if (this.medias) {
					this.medias.forEach((m, i) => {
						if (m.hitTest(x, y, this.camera, this.viewport)) hitIdx = i;
					});
				}
				if (hitIdx >= 0) {
					const clicked = this.medias[hitIdx];
					if (clicked.selected) {
						this.clearSelection();
					} else {
						this.isZoomMode = true;
						this.userScrolledWhileZoomed = false;
						this.medias.forEach((m, i) => {
							m.selected = i === hitIdx;
						});
						this.lastFocusedRef = clicked.data;
						this.onFocusChange?.(clicked.data);
						// Smoothly glide the clicked card to exact center (0, 0)
						this.scroll.target = this.scroll.current + clicked.getWrappedOffset(this.scroll.current);
						didClickSelect = true;
					}
				} else {
					this.clearSelection();
				}
			}
			this.isDown = false;
			this.isDragging = false;
			if (!didClickSelect) {
				this.onCheck();
			}
		}

		onWheel(e) {
			if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
			if (this.isZoomMode) this.userScrolledWhileZoomed = true;
			this.scroll.target += (e.deltaY > 0 ? this.scrollSpeed : -this.scrollSpeed) * 0.2;
			this.onCheckDebounce();
		}
		onCheck() {
			if (!this.medias || !this.medias[0]) return;
			const width = this.medias[0].width;
			const itemIndex = Math.round(Math.abs(this.scroll.target) / width);
			this.scroll.target = (this.scroll.target < 0 ? -1 : 1) * width * itemIndex;
		}
		onResize() {
			this.screen = { width: this.container.clientWidth, height: this.container.clientHeight };
			this.renderer.setSize(this.screen.width, this.screen.height);
			this.camera.perspective({ aspect: this.screen.width / this.screen.height });
			const fov = (this.camera.fov * Math.PI) / 180;
			const h = 2 * Math.tan(fov / 2) * this.camera.position.z;
			this.viewport = { width: h * this.camera.aspect, height: h };
			if (this.medias)
				this.medias.forEach((m) => m.onResize({ screen: this.screen, viewport: this.viewport }));
		}

		update() {
			this.scroll.current = lerp(this.scroll.current, this.scroll.target, this.scroll.ease);
			const direction = this.scroll.current > this.scroll.last ? 'right' : 'left';
			if (this.isZoomMode && this.userScrolledWhileZoomed && this.medias && this.medias.length) {
				let closestIdx = -1;
				let minDist = Infinity;
				for (let i = 0; i < this.medias.length; i++) {
					const m = this.medias[i];
					const dist = Math.abs(m.getWrappedOffset(this.scroll.current));
					if (dist < minDist) {
						minDist = dist;
						closestIdx = i;
					}
				}
				if (closestIdx >= 0) {
					for (let i = 0; i < this.medias.length; i++) {
						this.medias[i].selected = i === closestIdx;
					}
					const nextData = this.medias[closestIdx].data;
					if (this.lastFocusedRef !== nextData) {
						this.lastFocusedRef = nextData;
						this.onFocusChange?.(nextData);
					}
				}
			}
			const anySelected = this.medias ? this.medias.some((m) => m.selected) : false;
			if (this.medias) this.medias.forEach((m) => m.update(this.scroll, direction, anySelected));
			this.renderer.render({ scene: this.scene, camera: this.camera });
			this.scroll.last = this.scroll.current;
			this.raf = window.requestAnimationFrame(this.update);
		}

		addEventListeners() {
			this._onResize = this.onResize.bind(this);
			this._onWheel = this.onWheel.bind(this);
			this._onTouchDown = this.onTouchDown.bind(this);
			this._onTouchMove = this.onTouchMove.bind(this);
			this._onTouchUp = this.onTouchUp.bind(this);
			window.addEventListener('resize', this._onResize);
			this.container.addEventListener('wheel', this._onWheel);
			this.container.addEventListener('mousedown', this._onTouchDown);
			window.addEventListener('mousemove', this._onTouchMove);
			window.addEventListener('mouseup', this._onTouchUp);
			this.container.addEventListener('touchstart', this._onTouchDown, { passive: true });
			window.addEventListener('touchmove', this._onTouchMove, { passive: true });
			window.addEventListener('touchend', this._onTouchUp);
		}

		destroy() {
			window.cancelAnimationFrame(this.raf);
			window.removeEventListener('resize', this._onResize);
			this.container.removeEventListener('wheel', this._onWheel);
			this.container.removeEventListener('mousedown', this._onTouchDown);
			window.removeEventListener('mousemove', this._onTouchMove);
			window.removeEventListener('mouseup', this._onTouchUp);
			this.container.removeEventListener('touchstart', this._onTouchDown);
			window.removeEventListener('touchmove', this._onTouchMove);
			window.removeEventListener('touchend', this._onTouchUp);
			if (this.gl.canvas.parentNode) this.container.removeChild(this.gl.canvas);
		}
	}

	onMount(() => {
		gallery = new GalleryInstance(container, {
			items,
			bend,
			textColor,
			borderRadius,
			font,
			scrollSpeed,
			scrollEase,
			onFocusChange: (item) => {
				setHudItem(item);
			}
		});
	});

	onDestroy(() => {
		if (hudSwapTimer) clearTimeout(hudSwapTimer);
		if (gallery) gallery.destroy();
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="circular-stage">
	<div bind:this={container} class="circular-gallery"></div>

	{#if displayedItem && hudVisible}
		<div class="circular-hud-layer" aria-live="polite">
			<!-- Top-Left: Brand & Story -->
			<div
				class="hud-node hud-node--tl"
				in:kineticIn={{ delay: 10, duration: 420, x: -16, y: 10 }}
				out:kineticOut={{ duration: 140, x: -10, y: -6 }}
			>
				<div class="hud-box">
					<div class="hud-kicker">BRAND STORY</div>
					<div class="hud-title-mask">
						<h3 class="hud-brand">{displayedItem.brand || displayedItem.text}</h3>
					</div>
					{#if displayedItem.story}
						<div class="hud-title-mask">
							<p class="hud-copy hud-copy--rise">{displayedItem.story}</p>
						</div>
					{/if}
				</div>
				<svg class="hud-connector hud-connector--tl" viewBox="0 0 90 36" fill="none" aria-hidden="true">
					<path class="hud-line" d="M 0 10 L 58 10 L 84 31" />
					<circle class="hud-dot" cx="84" cy="31" r="4" />
				</svg>
				<svg class="hud-connector hud-connector--mobile" viewBox="0 0 16 28" fill="none" aria-hidden="true">
					<path class="hud-line" d="M 8 0 L 8 22" />
					<circle class="hud-dot" cx="8" cy="22" r="4" />
				</svg>
			</div>

			<!-- Top-Right: How We Improved Digital Presence -->
			{#if displayedItem.impact}
				<div
					class="hud-node hud-node--tr"
					in:kineticIn={{ delay: 30, duration: 420, x: 16, y: 10 }}
					out:kineticOut={{ duration: 140, x: 10, y: -6 }}
				>
					<svg class="hud-connector hud-connector--tr" viewBox="0 0 90 36" fill="none" aria-hidden="true">
						<path class="hud-line" d="M 90 10 L 32 10 L 6 31" />
						<circle class="hud-dot" cx="6" cy="31" r="4" />
					</svg>
					<svg class="hud-connector hud-connector--mobile" viewBox="0 0 16 28" fill="none" aria-hidden="true">
						<path class="hud-line" d="M 8 28 L 8 6" />
						<circle class="hud-dot" cx="8" cy="6" r="4" />
					</svg>
					<div class="hud-box hud-box--right">
						<div class="hud-kicker">DIGITAL PRESENCE</div>
						<div class="hud-title-mask">
							<p class="hud-copy hud-copy--rise">{displayedItem.impact}</p>
						</div>
					</div>
				</div>
			{/if}

			<!-- Bottom Row: Yellow Metric Boxes (no lines, no circles, fast center-out kinetic motion) -->
			{#if displayedItem.metrics && displayedItem.metrics.length > 0}
				<div
					class="hud-metrics-row"
					out:kineticOut={{ duration: 130, x: 0, y: 8 }}
				>
					{#each displayedItem.metrics as metric, i}
						{@const fromCenterX =
							displayedItem.metrics.length === 1
								? 0
								: i === 0
									? 72
									: i === displayedItem.metrics.length - 1
										? -72
										: 0}
						<div
							class="hud-metric-pill"
							in:kineticIn={{ delay: 20 + i * 25, duration: 300, x: fromCenterX, y: 8 }}
						>
							<span class="hud-metric-text">{metric}</span>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.circular-stage {
		position: relative;
		width: 100%;
	}

	.circular-gallery {
		width: 100%;
		height: 82vh;
		overflow: hidden;
		cursor: grab;
		position: relative;
		user-select: none;
		background: transparent;
		touch-action: pan-y;
	}

	.circular-hud-layer {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 20;
	}

	.hud-node {
		position: absolute;
		display: flex;
		align-items: flex-start;
		gap: 0.35rem;
		color: var(--text-dark, #1c1c1c);
	}

	:global(.dark) .hud-node {
		color: #fffaf4;
	}

	.hud-node--tl {
		top: 10%;
		left: clamp(1rem, 4vw, 4.5rem);
		max-width: min(26vw, 310px);
	}

	.hud-node--tr {
		top: 12%;
		right: clamp(1rem, 4vw, 4.5rem);
		max-width: min(25vw, 300px);
		justify-content: flex-end;
	}

	.hud-metrics-row {
		position: absolute;
		bottom: 1.5rem;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0.65rem;
		width: min(92vw, 720px);
	}

	.hud-box {
		border: 1.5px solid currentColor;
		background: rgba(255, 250, 244, 0.86);
		backdrop-filter: blur(6px);
		padding: 0.75rem 0.95rem;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	:global(.dark) .hud-box {
		background: rgba(20, 20, 24, 0.86);
	}

	.hud-box--right {
		text-align: right;
	}

	.hud-kicker {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.64rem;
		font-weight: 800;
		letter-spacing: 0.14em;
		opacity: 0.6;
	}

	.hud-title-mask {
		overflow: hidden;
	}

	.hud-brand {
		margin: 0;
		font-family: var(--font-heading, 'Bricolage Grotesque', system-ui, sans-serif);
		font-size: clamp(0.95rem, 1.5vw, 1.2rem);
		font-weight: 900;
		letter-spacing: 0.03em;
		text-transform: uppercase;
		animation: kineticWordRise 540ms cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	.hud-copy {
		margin: 0;
		font-size: 0.78rem;
		line-height: 1.45;
		font-weight: 500;
		opacity: 0.88;
	}

	.hud-copy--rise {
		animation: kineticWordRise 500ms 200ms cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	.hud-metric-pill {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-size: 0.74rem;
		font-weight: 900;
		letter-spacing: 0.1em;
		padding: 0.4rem 0.75rem;
		background: var(--service-accent, #ffe100);
		color: var(--service-on-accent, #141414);
		border: 1.5px solid currentColor;
		white-space: nowrap;
		overflow: hidden;
	}

	.hud-metric-text {
		display: inline-block;
		animation: kineticWordRise 480ms 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	.hud-connector {
		flex-shrink: 0;
		overflow: visible;
	}

	.hud-connector--tl,
	.hud-connector--tr {
		width: 68px;
		height: 28px;
		margin-top: 0.45rem;
	}

	.hud-connector--mobile {
		display: none;
		width: 16px;
		height: 28px;
	}

	.hud-line {
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-dasharray: 140;
		stroke-dashoffset: 140;
		animation: drawLine 480ms 210ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
	}

	.hud-dot {
		fill: var(--service-accent, #ffe100);
		stroke: currentColor;
		stroke-width: 1.5;
	}

	@keyframes kineticWordRise {
		from {
			transform: translateY(110%);
			opacity: 0;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}

	@keyframes drawLine {
		to {
			stroke-dashoffset: 0;
		}
	}

	@media (max-width: 960px) {
		.hud-connector--tl,
		.hud-connector--tr {
			width: 44px;
			height: 20px;
		}
		.hud-node--tl,
		.hud-node--tr {
			max-width: 34vw;
			top: 6%;
		}
	}

	@media (max-width: 768px) {
		.circular-gallery {
			height: 86vh;
			min-height: 620px;
		}
		.circular-hud-layer {
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			align-items: center;
			padding: 0.15rem 0.75rem 1.25rem;
			gap: 0.65rem;
		}
		.hud-node {
			position: static;
			max-width: 100%;
			transform: none;
			width: auto;
			flex-direction: column;
			align-items: center;
			gap: 0;
		}
		.hud-node--tl {
			order: 1;
			margin-top: -0.35rem;
		}
		.hud-node--tr {
			order: 2;
			margin-top: auto;
			margin-bottom: 0.25rem;
		}
		.hud-metrics-row {
			order: 3;
			position: static;
			transform: none;
			width: 100%;
			justify-content: center;
			gap: 0.5rem;
		}
		.hud-connector--tl,
		.hud-connector--tr {
			display: none;
		}
		.hud-connector--mobile {
			display: block;
		}
		.hud-box {
			width: min(72vw, 265px);
			padding: 0.6rem 0.8rem;
			flex: none;
		}
		.hud-box--right {
			text-align: left;
		}
		.hud-brand {
			font-size: 0.9rem;
		}
		.hud-copy {
			font-size: 0.72rem;
			line-height: 1.42;
		}
		.hud-metric-pill {
			font-size: 0.62rem;
			padding: 0.25rem 0.5rem;
		}
	}

	.circular-gallery :global(canvas) {
		width: 100% !important;
		height: 100% !important;
		display: block;
	}

	.circular-gallery:active {
		cursor: grabbing;
	}
</style>
