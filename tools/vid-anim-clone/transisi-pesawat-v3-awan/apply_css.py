from pathlib import Path

W = Path(r'C:\laragon\www\Acterra\tools\vid-anim-clone\transisi-pesawat-v3-awan')
CSS = Path(r'C:\laragon\www\Acterra\resources\css\app.css')

keyframes = (W / 'generated_keyframes.css').read_text(encoding='utf-8')

base = r"""/* Auth transition: airplane / cloud flight between Login and Register */
:root {
    --auth-flight-duration: 1600ms;
    --auth-flight-old-anim: auth-flight-old-right;
    --auth-flight-clip-anim: auth-flight-clip-right;
    --auth-flight-tear-anim: auth-flight-tear-right;
    --auth-flight-plane-anim: auth-flight-plane-right;
    --auth-flight-tether-top-anim: auth-flight-tether-top-right;
    --auth-flight-tether-bottom-anim: auth-flight-tether-bottom-right;
}

html[data-auth-flight='to-login'] {
    --auth-flight-old-anim: auth-flight-old-left;
    --auth-flight-clip-anim: auth-flight-clip-left;
    --auth-flight-tear-anim: auth-flight-tear-left;
    --auth-flight-plane-anim: auth-flight-plane-left;
    --auth-flight-tether-top-anim: auth-flight-tether-top-left;
    --auth-flight-tether-bottom-anim: auth-flight-tether-bottom-left;
}

.auth-flight-root {
    display: none;
}

html[data-auth-flight] .auth-flight-root {
    display: block;
}

html.auth-flight-live-hidden .auth-flight-root {
    visibility: hidden;
}

.auth-sky-backdrop {
    position: fixed;
    inset: 0;
    z-index: -10;
    pointer-events: none;
    overflow: hidden;
    background: linear-gradient(
        180deg,
        #dbe7ff 0%,
        #eef4ff 42%,
        #dfe9ff 100%
    );
}

.auth-sky-clouds {
    position: absolute;
    inset: -4%;
    animation: auth-sky-drift 14s ease-in-out infinite alternate;
}

@keyframes auth-sky-drift {
    from {
        transform: translateX(-1.2vw);
    }
    to {
        transform: translateX(1.2vw);
    }
}

.auth-flight-layer {
    position: fixed;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
}

.auth-flight-dashes {
    view-transition-name: auth-flight-dashes;
}

.auth-flight-tear {
    view-transition-name: auth-flight-tear;
}

.auth-flight-tear-inner {
    position: absolute;
    inset: 0;
}

html[data-auth-flight='to-login'] .auth-flight-tear-inner {
    transform: scaleX(-1);
}

.auth-flight-tear-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
}

.auth-flight-dot {
    position: absolute;
    left: calc(50% - 3.75vw);
    width: clamp(10px, 1.45vw, 19px);
    aspect-ratio: 1;
    border-radius: 9999px;
    background: #12264f;
    transform: translate(-50%, -50%);
}

.auth-flight-dot-top {
    top: 20.8%;
}

.auth-flight-dot-bottom {
    top: 79.2%;
}

.auth-flight-tether {
    background: #12264f;
}

.auth-flight-tether-top {
    view-transition-name: auth-flight-tether-top;
}

.auth-flight-tether-bottom {
    view-transition-name: auth-flight-tether-bottom;
}

.auth-flight-trail {
    view-transition-name: auth-flight-trail;
}

.auth-flight-trail-inner {
    position: absolute;
    inset: 0;
}

html[data-auth-flight='to-login'] .auth-flight-trail-inner {
    transform: scaleX(-1);
}

.auth-flight-trail-dot {
    position: absolute;
    top: 50%;
    aspect-ratio: 1;
    border-radius: 9999px;
    background: #4c74da;
    transform: translate(-50%, -50%);
}

.auth-flight-plane {
    view-transition-name: auth-flight-plane;
}

.auth-flight-plane-inner {
    position: absolute;
    left: calc(50% - 8.3vw);
    top: calc(50% - 3.26vw);
    width: 16.6vw;
    aspect-ratio: 280 / 110;
}

html[data-auth-flight='to-login'] .auth-flight-plane-inner {
    transform: scaleX(-1);
}

.auth-flight-plane-svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
}

::view-transition-group(root) {
    z-index: 1;
    animation: none;
}

::view-transition-group(auth-flight-dashes) {
    z-index: 3;
    animation: none;
}

::view-transition-group(auth-flight-tear) {
    z-index: 4;
    animation: none;
}

::view-transition-group(auth-flight-trail) {
    z-index: 5;
    animation: none;
}

::view-transition-group(auth-flight-tether-top),
::view-transition-group(auth-flight-tether-bottom) {
    z-index: 6;
    animation: none;
}

::view-transition-group(auth-flight-plane) {
    z-index: 7;
    animation: none;
}

::view-transition-old(root) {
    animation-name: var(--auth-flight-old-anim);
    animation-duration: var(--auth-flight-duration);
    animation-timing-function: linear;
    animation-fill-mode: both;
}

::view-transition-new(root) {
    animation-name: var(--auth-flight-clip-anim);
    animation-duration: var(--auth-flight-duration);
    animation-timing-function: linear;
    animation-fill-mode: both;
}

::view-transition-old(auth-flight-dashes),
::view-transition-old(auth-flight-tear),
::view-transition-old(auth-flight-trail),
::view-transition-old(auth-flight-tether-top),
::view-transition-old(auth-flight-tether-bottom),
::view-transition-old(auth-flight-plane) {
    display: none;
}

::view-transition-new(auth-flight-dashes) {
    animation-name: auth-flight-dashes-drift;
    animation-duration: var(--auth-flight-duration);
    animation-timing-function: linear;
    animation-fill-mode: both;
}

::view-transition-new(auth-flight-tear) {
    animation-name: var(--auth-flight-tear-anim);
    animation-duration: var(--auth-flight-duration);
    animation-timing-function: linear;
    animation-fill-mode: both;
}

::view-transition-new(auth-flight-trail) {
    animation-name: var(--auth-flight-plane-anim), auth-flight-trail-fade;
    animation-duration: var(--auth-flight-duration), var(--auth-flight-duration);
    animation-timing-function: linear, linear;
    animation-fill-mode: both, both;
}

::view-transition-new(auth-flight-tether-top) {
    animation-name: var(--auth-flight-tether-top-anim);
    animation-duration: var(--auth-flight-duration);
    animation-timing-function: linear;
    animation-fill-mode: both;
}

::view-transition-new(auth-flight-tether-bottom) {
    animation-name: var(--auth-flight-tether-bottom-anim);
    animation-duration: var(--auth-flight-duration);
    animation-timing-function: linear;
    animation-fill-mode: both;
}

::view-transition-new(auth-flight-plane) {
    animation-name: var(--auth-flight-plane-anim);
    animation-duration: var(--auth-flight-duration);
    animation-timing-function: linear;
    animation-fill-mode: both;
}

@keyframes auth-flight-trail-fade {
    0% {
        opacity: 1;
    }
    86% {
        opacity: 1;
    }
    100% {
        opacity: 0;
    }
}

"""

tail = r"""
@media (prefers-reduced-motion: reduce) {
    .auth-sky-clouds {
        animation: none;
    }
    .mission-transition .mission-reveal,
    .mission-transition .mission-reveal-meta,
    .mission-transition .mission-reveal-points {
        opacity: 1;
        animation: none;
        transform: none;
    }
    html[data-auth-flight] .auth-flight-root {
        display: none;
    }
    ::view-transition-old(root),
    ::view-transition-new(root),
    ::view-transition-group(*),
    ::view-transition-old(*),
    ::view-transition-new(*) {
        animation-duration: 0.01ms !important;
        animation-delay: 0ms !important;
    }
}
"""

lines = CSS.read_text(encoding='utf-8').splitlines()
# keep everything before the auth transition block (line 1018 is 1-based)
idx = next(i for i, l in enumerate(lines) if 'Auth transition: airplane' in l)
prefix = '\n'.join(lines[:idx]).rstrip() + '\n\n'
CSS.write_text(prefix + base + keyframes + tail, encoding='utf-8')
print('spliced app.css at line', idx + 1, 'new total lines', len(CSS.read_text(encoding='utf-8').splitlines()))
