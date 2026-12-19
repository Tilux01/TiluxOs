const PREF_KEY = "tiluxos.prefs.v1"
const FS_KEY = "tiluxos.fs.v2"
const HIST_KEY = "tiluxos.term.hist.v1"

const prefs = Object.assign({
    accent: "#5b8cff",
    dock: true,
    blur: 22,
    motion: true
}, JSON.parse(localStorage.getItem(PREF_KEY) || "{}"))

const savePrefs = () => localStorage.setItem(PREF_KEY, JSON.stringify(prefs))

const applyPrefs = () => {
    document.documentElement.style.setProperty("--os-accent", prefs.accent)
    document.documentElement.style.setProperty("--os-blur", prefs.blur + "px")
    const rgb = hexToRgb(prefs.accent)
    document.documentElement.style.setProperty("--os-accent-soft", `rgba(${rgb},.16)`)
    document.body.classList.toggle("tw-flat-motion", !prefs.motion)
    const dock = document.getElementById("tw-dock")
    if (dock) dock.classList.toggle("tw-dock-off", !prefs.dock)
}

const hexToRgb = (hex) => {
    const clean = String(hex).replace("#", "")
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean
    const num = parseInt(full, 16)
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255].join(",")
}

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))

const svg = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`

const ICO = {
    gallery: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.6" cy="8.6" r="1.6"/><path d="M21 15l-5-5L5 21"/>'),
    camera: svg('<path d="M3 8a2 2 0 0 1 2-2h2l1.2-2h7.6L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.4"/>'),
    terminal: svg('<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M7 10l2.4 2L7 14"/><path d="M12.4 15h4.6"/>'),
    settings: svg('<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2.1"/><circle cx="15" cy="16" r="2.1"/>'),
    launcher: svg('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    min: svg('<path d="M5 12h14"/>'),
    max: svg('<rect x="5" y="5" width="14" height="14" rx="2.5"/>'),
    upload: svg('<path d="M12 16V4"/><path d="M8 8l4-4 4 4"/><path d="M4 16v2a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2"/>'),
    download: svg('<path d="M12 4v12"/><path d="M8 12l4 4 4-4"/><path d="M4 16v2a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2"/>'),
    trash: svg('<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/>'),
    heart: svg('<path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7 2.7C19 15.6 12 20 12 20z"/>'),
    left: svg('<path d="M14 6l-6 6 6 6"/>'),
    right: svg('<path d="M10 6l6 6-6 6"/>'),
    image: svg('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.6" cy="9.6" r="1.6"/><path d="M21 16l-5-5L6 20"/>'),
    video: svg('<path d="M3 7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M16 10l5-3v10l-5-3"/>'),
    mirror: svg('<path d="M12 3v18"/><path d="M8.5 7L4 12l4.5 5z"/><path d="M15.5 7L20 12l-4.5 5z"/>'),
    grid: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>'),
    refresh: svg('<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4h-4"/>')
}

let toastTimer = null
const toast = (message) => {
    let node = document.querySelector(".tw-toast")
    if (!node) {
        node = document.createElement("div")
        node.className = "tw-toast"
        document.body.appendChild(node)
    }
    node.textContent = message
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => node.remove(), 2400)
}

const headerBottom = () => {
    const header = document.querySelector("header")
    if (!header) return 56
    const rect = header.getBoundingClientRect()
    return rect.height > 0 ? rect.bottom : 56
}

const W = { wins: new Map(), z: 60, count: 0 }

const clampWindow = (w, h) => {
    const maxW = Math.max(380, window.innerWidth - 60)
    const maxH = Math.max(320, window.innerHeight - headerBottom() - 110)
    return { w: Math.min(w, maxW), h: Math.min(h, maxH) }
}

const createWindow = (app) => {
    const size = clampWindow(app.w || 880, app.h || 580)
    const offset = (W.count++ % 5) * 26
    const el = document.createElement("div")
    el.className = "tw-win"
    el.style.width = size.w + "px"
    el.style.height = size.h + "px"
    el.style.left = Math.max(16, (window.innerWidth - size.w) / 2 + offset) + "px"
    el.style.top = Math.max(headerBottom() + 10, headerBottom() + 18 + offset) + "px"
    el.innerHTML = `
        <div class="tw-bar">
            <span class="tw-ico">${app.icon}</span>
            <span class="tw-title">${esc(app.title)}</span>
            <span class="tw-actions">
                <button class="tw-btn" data-act="min" title="Minimize">${ICO.min}</button>
                <button class="tw-btn" data-act="max" title="Maximize">${ICO.max}</button>
                <button class="tw-btn tw-close" data-act="close" title="Close">${ICO.close}</button>
            </span>
        </div>
        <div class="tw-body"></div>
        <div class="tw-resize"></div>
    `
    const layer = document.getElementById("tw-layer") || (() => {
        const node = document.createElement("div")
        node.id = "tw-layer"
        document.body.appendChild(node)
        return node
    })()
    layer.appendChild(el)

    const win = { id: app.id, el, app, maximized: false, snap: null, rect: null, state: "normal", cleanups: [] }
    win.onCleanup = (fn) => win.cleanups.push(fn)
    const body = el.querySelector(".tw-body")
    const bar = el.querySelector(".tw-bar")

    const focus = () => {
        W.wins.forEach((item) => item.el.classList.remove("is-focus"))
        el.classList.add("is-focus")
        el.style.zIndex = ++W.z
    }

    const snapRect = (zone) => {
        const top = headerBottom()
        const fullW = window.innerWidth
        const fullH = Math.max(300, window.innerHeight - top)
        if (zone === "max") return { left: 0, top, width: fullW, height: fullH }
        const half = Math.round(fullW / 2)
        if (zone === "left") return { left: 0, top, width: half, height: fullH }
        return { left: half, top, width: fullW - half, height: fullH }
    }

    const applyRect = (rect, animate) => {
        if (animate && prefs.motion) {
            el.classList.add("tw-anim")
            clearTimeout(win.animTimer)
            win.animTimer = setTimeout(() => el.classList.remove("tw-anim"), 280)
        }
        el.style.left = rect.left + "px"
        el.style.top = rect.top + "px"
        el.style.width = rect.width + "px"
        el.style.height = rect.height + "px"
    }

    const clearSnap = () => {
        el.classList.remove("is-max", "is-snap")
        win.maximized = false
        win.snap = null
    }

    const snapTo = (zone) => {
        clearSnap()
        if (zone === "max") {
            win.maximized = true
            el.classList.add("is-max")
        } else {
            win.snap = zone
            el.classList.add("is-snap")
        }
        applyRect(snapRect(zone), true)
    }

    const snapZoneAt = (x, y) => {
        if (y <= 8) return "max"
        if (x <= 8) return "left"
        if (x >= window.innerWidth - 8) return "right"
        return null
    }

    const ghostZone = (zone) => {
        let node = document.getElementById("tw-snap-ghost")
        if (!zone) {
            if (node) node.classList.remove("is-on")
            return
        }
        if (!node) {
            node = document.createElement("div")
            node.id = "tw-snap-ghost"
            node.className = "tw-snap-ghost"
            layer.insertBefore(node, layer.firstChild)
        }
        const r = snapRect(zone)
        node.style.left = r.left + "px"
        node.style.top = r.top + "px"
        node.style.width = r.width + "px"
        node.style.height = r.height + "px"
        node.classList.add("is-on")
    }

    const minimize = () => {
        win.state = "min"
        document.dispatchEvent(new CustomEvent("tw:windows"))
        if (!prefs.motion) {
            el.classList.add("is-min")
            return
        }
        el.classList.add("is-minning")
        clearTimeout(win.minTimer)
        win.minTimer = setTimeout(() => {
            el.classList.remove("is-minning")
            el.classList.add("is-min")
        }, 170)
    }

    const restore = () => {
        const hidden = el.classList.contains("is-min") || el.classList.contains("is-minning")
        clearTimeout(win.minTimer)
        win.state = "normal"
        el.classList.remove("is-min", "is-minning")
        if (hidden && prefs.motion) {
            el.style.animation = "none"
            void el.offsetWidth
            el.style.animation = ""
        }
        focus()
        document.dispatchEvent(new CustomEvent("tw:windows"))
    }

    const toggleMax = () => {
        if (win.maximized || win.snap) {
            const prev = win.rect
            clearSnap()
            if (prev) applyRect(prev, true)
            return
        }
        const r = el.getBoundingClientRect()
        win.rect = { left: r.left, top: r.top, width: r.width, height: r.height }
        snapTo("max")
    }

    const close = () => {
        win.cleanups.forEach((fn) => {
            try { fn() } catch (err) { console.warn(err) }
        })
        if (typeof app.onClose === "function") {
            try { app.onClose() } catch (err) { console.warn(err) }
        }
        el.remove()
        W.wins.delete(app.id)
        W.count = Math.max(0, W.count - 1)
        document.dispatchEvent(new CustomEvent("tw:windows"))
    }

    win.focus = focus
    win.restore = restore
    win.close = close
    win.reflow = () => {
        if (win.maximized) applyRect(snapRect("max"), false)
        else if (win.snap) applyRect(snapRect(win.snap), false)
    }

    el.addEventListener("pointerdown", focus)

    el.querySelector('[data-act="min"]').addEventListener("click", minimize)
    el.querySelector('[data-act="max"]').addEventListener("click", toggleMax)
    el.querySelector('[data-act="close"]').addEventListener("click", close)

    bar.addEventListener("dblclick", (ev) => {
        if (!ev.target.closest(".tw-btn")) toggleMax()
    })

    bar.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0 || ev.target.closest(".tw-btn")) return
        if (win.maximized || win.snap) {
            const prev = win.rect
            clearSnap()
            el.classList.remove("tw-anim")
            if (prev) {
                el.style.width = prev.width + "px"
                el.style.height = prev.height + "px"
                el.style.left = Math.round(Math.min(Math.max(ev.clientX - prev.width / 2, 8), window.innerWidth - prev.width - 8)) + "px"
                el.style.top = Math.max(headerBottom(), ev.clientY - 21) + "px"
            }
        }
        const rect = el.getBoundingClientRect()
        const startX = ev.clientX
        const startY = ev.clientY
        let zone = null
        bar.setPointerCapture(ev.pointerId)
        const move = (moveEv) => {
            const nx = Math.min(Math.max(rect.left + moveEv.clientX - startX, -rect.width + 140), window.innerWidth - 140)
            const ny = Math.min(Math.max(rect.top + moveEv.clientY - startY, headerBottom()), window.innerHeight - 70)
            el.style.left = nx + "px"
            el.style.top = ny + "px"
            const next = snapZoneAt(moveEv.clientX, moveEv.clientY)
            if (next !== zone) {
                zone = next
                ghostZone(zone)
            }
        }
        const up = (upEv) => {
            const target = snapZoneAt(upEv.clientX, upEv.clientY)
            finish()
            if (!target) return
            win.rect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
            snapTo(target)
        }
        const cancel = () => finish()
        const finish = () => {
            bar.removeEventListener("pointermove", move)
            bar.removeEventListener("pointerup", up)
            bar.removeEventListener("pointercancel", cancel)
            ghostZone(null)
        }
        bar.addEventListener("pointermove", move)
        bar.addEventListener("pointerup", up)
        bar.addEventListener("pointercancel", cancel)
    })

    const grip = el.querySelector(".tw-resize")
    grip.addEventListener("pointerdown", (ev) => {
        if (ev.button !== 0) return
        ev.stopPropagation()
        const rect = el.getBoundingClientRect()
        const startX = ev.clientX
        const startY = ev.clientY
        grip.setPointerCapture(ev.pointerId)
        const move = (moveEv) => {
            const nw = Math.min(Math.max(rect.width + moveEv.clientX - startX, 380), window.innerWidth - rect.left)
            const nh = Math.min(Math.max(rect.height + moveEv.clientY - startY, 320), window.innerHeight - rect.top)
            el.style.width = nw + "px"
            el.style.height = nh + "px"
        }
        const up = () => {
            grip.removeEventListener("pointermove", move)
            grip.removeEventListener("pointerup", up)
        }
        grip.addEventListener("pointermove", move)
        grip.addEventListener("pointerup", up)
    })

    W.wins.set(app.id, win)
    focus()
    app.render(body, win)
    document.dispatchEvent(new CustomEvent("tw:windows"))
    return win
}

const GALLERY_DB = "tiluxos-gallery"
const GALLERY_STORE = "items"
let gdb = null
let gdbBroken = false
let memFallback = []

const openGalleryDb = () => new Promise((resolve) => {
    if (gdb) return resolve(gdb)
    if (gdbBroken || typeof indexedDB === "undefined") {
        gdbBroken = true
        return resolve(null)
    }
    const req = indexedDB.open(GALLERY_DB, 1)
    req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(GALLERY_STORE)) {
            db.createObjectStore(GALLERY_STORE, { keyPath: "id" })
        }
    }
    req.onsuccess = () => {
        gdb = req.result
        resolve(gdb)
    }
    req.onerror = () => {
        gdbBroken = true
        resolve(null)
    }
})

const dbRun = (mode, action) => new Promise((resolve) => {
    openGalleryDb().then((db) => {
        if (!db) return resolve(null)
        const tx = db.transaction(GALLERY_STORE, mode)
        const store = tx.objectStore(GALLERY_STORE)
        const request = action(store)
        tx.oncomplete = () => resolve(request ? request.result : null)
        tx.onerror = () => resolve(null)
    })
})

const Gallery = {
    items: [],
    listeners: new Set(),
    ready: false,
    async load() {
        const rows = gdbBroken ? memFallback : await dbRun("readonly", (store) => store.getAll())
        this.items = (rows || []).map((item) => this.hydrate(item)).sort((a, b) => b.createdAt - a.createdAt)
        this.ready = true
        this.emit()
    },
    hydrate(item) {
        const copy = Object.assign({}, item)
        copy.url = copy.type === "video" ? URL.createObjectURL(copy.data) : copy.data
        return copy
    },
    emit() {
        this.listeners.forEach((fn) => {
            try { fn() } catch (err) { console.warn(err) }
        })
    },
    subscribe(fn) {
        this.listeners.add(fn)
        return () => this.listeners.delete(fn)
    },
    async add(file) {
        const id = "g" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
        const record = {
            id,
            type: file.type || "image",
            name: file.name || "capture",
            album: file.album || "Uploads",
            favorite: false,
            createdAt: Date.now(),
            w: file.w || 0,
            h: file.h || 0,
            size: typeof file.data === "string" ? Math.round(file.data.length * 0.75) : (file.data.size || 0),
            data: file.data
        }
        if (gdbBroken) {
            memFallback.push(record)
        } else {
            await dbRun("readwrite", (store) => store.put(record))
        }
        const item = this.hydrate(record)
        this.items.unshift(item)
        this.emit()
        return item
    },
    async remove(id) {
        const index = this.items.findIndex((item) => item.id === id)
        if (index >= 0) {
            const [item] = this.items.splice(index, 1)
            if (item.url && item.type === "video") URL.revokeObjectURL(item.url)
        }
        memFallback = memFallback.filter((item) => item.id !== id)
        if (!gdbBroken) await dbRun("readwrite", (store) => store.delete(id))
        this.emit()
    },
    async toggleFavorite(id) {
        const item = this.items.find((entry) => entry.id === id)
        if (!item) return
        item.favorite = !item.favorite
        const record = Object.assign({}, item)
        delete record.url
        if (gdbBroken) {
            const mem = memFallback.find((entry) => entry.id === id)
            if (mem) mem.favorite = item.favorite
        } else {
            await dbRun("readwrite", (store) => store.put(record))
        }
        this.emit()
    },
    async clear() {
        this.items.forEach((item) => {
            if (item.url && item.type === "video") URL.revokeObjectURL(item.url)
        })
        this.items = []
        memFallback = []
        if (!gdbBroken) await dbRun("readwrite", (store) => store.clear())
        this.emit()
    },
    bytes() {
        return this.items.reduce((total, item) => total + (item.size || 0), 0)
    }
}

const formatBytes = (bytes) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / 1048576).toFixed(2) + " MB"
}

const formatDate = (stamp) => new Date(stamp).toLocaleString(undefined, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })

const downloadItem = (item) => {
    const link = document.createElement("a")
    link.href = item.url
    link.download = item.name
    document.body.appendChild(link)
    link.click()
    link.remove()
}

const FILTERS = [
    { id: "all", label: "All" },
    { id: "fav", label: "Favorites" },
    { id: "cam", label: "Camera" },
    { id: "up", label: "Uploads" }
]

let galleryFilter = "all"

const filteredItems = () => {
    const list = Gallery.items
    if (galleryFilter === "fav") return list.filter((item) => item.favorite)
    if (galleryFilter === "cam") return list.filter((item) => item.album === "Camera")
    if (galleryFilter === "up") return list.filter((item) => item.album === "Uploads")
    return list
}

const openLightbox = (startId) => {
    const items = filteredItems()
    let index = Math.max(0, items.findIndex((item) => item.id === startId))
    if (!items.length) return
    const overlay = document.createElement("div")
    overlay.className = "gl-viewer"
    overlay.innerHTML = `
        <div class="gl-viewer-top">
            <div class="gl-viewer-title"><strong></strong><span></span></div>
            <div class="gl-viewer-actions">
                <button class="gl-mini" data-act="fav" title="Favorite">${ICO.heart}</button>
                <button class="gl-mini" data-act="save" title="Download">${ICO.download}</button>
                <button class="gl-mini" data-act="del" title="Delete">${ICO.trash}</button>
                <button class="gl-mini" data-act="close" title="Close">${ICO.close}</button>
            </div>
        </div>
        <div class="gl-viewer-body">
            <button class="gl-arrow gl-prev" data-act="prev">${ICO.left}</button>
            <div class="gl-media"></div>
            <button class="gl-arrow gl-next" data-act="next">${ICO.right}</button>
        </div>
    `
    const media = overlay.querySelector(".gl-media")
    const title = overlay.querySelector(".gl-viewer-title strong")
    const meta = overlay.querySelector(".gl-viewer-title span")
    const favBtn = overlay.querySelector('[data-act="fav"]')

    const paint = () => {
        const item = items[index]
        if (item.type === "video") {
            media.innerHTML = `<video src="${item.url}" controls autoplay muted playsinline></video>`
        } else {
            media.innerHTML = `<img src="${item.url}" alt="${esc(item.name)}">`
        }
        title.textContent = item.name
        const dims = item.w && item.h ? `${item.w} x ${item.h}, ` : ""
        meta.textContent = `${dims}${formatDate(item.createdAt)}, ${formatBytes(item.size || 0)}`
        favBtn.classList.toggle("is-fav", !!item.favorite)
        overlay.querySelector(".gl-prev").style.visibility = items.length > 1 ? "visible" : "hidden"
        overlay.querySelector(".gl-next").style.visibility = items.length > 1 ? "visible" : "hidden"
    }

    const step = (delta) => {
        index = (index + delta + items.length) % items.length
        paint()
    }

    const close = () => {
        document.removeEventListener("keydown", onKey)
        Gallery.listeners.delete(onChange)
        overlay.remove()
    }

    const onChange = () => {
        const next = filteredItems()
        if (!next.length) return close()
        const currentId = items[index] && items[index].id
        const nextIndex = next.findIndex((item) => item.id === currentId)
        items.length = 0
        next.forEach((item) => items.push(item))
        index = nextIndex < 0 ? 0 : nextIndex
        paint()
    }

    const onKey = (ev) => {
        if (ev.key === "Escape") close()
        if (ev.key === "ArrowRight") step(1)
        if (ev.key === "ArrowLeft") step(-1)
    }

    overlay.addEventListener("click", (ev) => {
        const act = ev.target.closest("[data-act]")
        if (ev.target === overlay || ev.target.classList.contains("gl-viewer-body")) {
            close()
            return
        }
        if (!act) return
        const item = items[index]
        const action = act.dataset.act
        if (action === "close") close()
        if (action === "prev") step(-1)
        if (action === "next") step(1)
        if (action === "save") downloadItem(item)
        if (action === "fav") Gallery.toggleFavorite(item.id)
        if (action === "del") {
            Gallery.remove(item.id)
            toast("Deleted " + item.name)
        }
    })

    Gallery.subscribe(onChange)
    document.addEventListener("keydown", onKey)
    document.body.appendChild(overlay)
    paint()
}

const renderGallery = (body, win) => {
    body.innerHTML = `
        <div class="gl-wrap">
            <div class="gl-top">
                <div class="gl-heading">
                    <h1>Gallery</h1>
                    <span class="gl-count"></span>
                </div>
                <button class="gl-btn gl-primary" data-act="upload">${ICO.upload} Add photos</button>
            </div>
            <div class="gl-tabs"></div>
            <div class="gl-grid"></div>
            <input type="file" accept="image/*" multiple hidden>
        </div>
    `
    const grid = body.querySelector(".gl-grid")
    const tabs = body.querySelector(".gl-tabs")
    const count = body.querySelector(".gl-count")
    const input = body.querySelector("input")

    const drawTabs = () => {
        tabs.innerHTML = FILTERS.map((filter) => {
            const n = filter.id === "all" ? Gallery.items.length
                : filter.id === "fav" ? Gallery.items.filter((item) => item.favorite).length
                : filter.id === "cam" ? Gallery.items.filter((item) => item.album === "Camera").length
                : Gallery.items.filter((item) => item.album === "Uploads").length
            return `<button class="gl-tab ${filter.id === galleryFilter ? "is-active" : ""}" data-tab="${filter.id}">${filter.label} ${n}</button>`
        }).join("")
    }

    const draw = () => {
        drawTabs()
        count.textContent = `${Gallery.items.length} item${Gallery.items.length === 1 ? "" : "s"}, ${formatBytes(Gallery.bytes())} stored`
        const items = filteredItems()
        if (!items.length) {
            grid.style.display = "none"
            let empty = body.querySelector(".gl-empty")
            if (!empty) {
                empty = document.createElement("div")
                empty.className = "gl-empty"
                empty.innerHTML = `${ICO.image}<h3>Nothing here yet</h3><p>Add photos from your device or take a shot with the Camera app and it will land right here.</p>`
                body.querySelector(".gl-wrap").appendChild(empty)
            }
            return
        }
        const empty = body.querySelector(".gl-empty")
        if (empty) empty.remove()
        grid.style.display = "grid"
        grid.innerHTML = items.map((item) => `
            <div class="gl-tile" data-id="${item.id}">
                ${item.type === "video"
                    ? `<video src="${item.url}" muted playsinline preload="metadata"></video><span class="gl-badge">Video</span>`
                    : `<img src="${item.url}" alt="${esc(item.name)}" loading="lazy">`}
                <div class="gl-tile-bar">
                    <span class="gl-tile-name">${esc(item.name)}</span>
                    <button class="gl-mini ${item.favorite ? "is-fav" : ""}" data-act="fav" title="Favorite">${ICO.heart}</button>
                    <button class="gl-mini" data-act="save" title="Download">${ICO.download}</button>
                    <button class="gl-mini" data-act="del" title="Delete">${ICO.trash}</button>
                </div>
            </div>
        `).join("")
    }

    const unsubscribe = Gallery.subscribe(draw)
    win.onCleanup(unsubscribe)

    tabs.addEventListener("click", (ev) => {
        const tab = ev.target.closest("[data-tab]")
        if (!tab) return
        galleryFilter = tab.dataset.tab
        draw()
    })

    grid.addEventListener("click", (ev) => {
        const tile = ev.target.closest(".gl-tile")
        if (!tile) return
        const id = tile.dataset.id
        const action = ev.target.closest("[data-act]")
        if (!action) return openLightbox(id)
        ev.stopPropagation()
        const item = Gallery.items.find((entry) => entry.id === id)
        if (!item) return
        if (action.dataset.act === "fav") Gallery.toggleFavorite(id)
        if (action.dataset.act === "save") downloadItem(item)
        if (action.dataset.act === "del") {
            Gallery.remove(id)
            toast("Deleted " + item.name)
        }
    })

    body.querySelector('[data-act="upload"]').addEventListener("click", () => input.click())

    input.addEventListener("change", () => {
        const files = Array.from(input.files || [])
        if (!files.length) return
        Promise.all(files.map((file) => new Promise((resolve) => {
            const reader = new FileReader()
            reader.onload = () => {
                const probe = new Image()
                probe.onload = () => {
                    Gallery.add({
                        type: "image",
                        name: file.name,
                        album: "Uploads",
                        data: reader.result,
                        w: probe.naturalWidth,
                        h: probe.naturalHeight
                    }).then(resolve)
                }
                probe.onerror = () => Gallery.add({ type: "image", name: file.name, album: "Uploads", data: reader.result }).then(resolve)
                probe.src = reader.result
            }
            reader.onerror = () => resolve(null)
            reader.readAsDataURL(file)
        }))).then(() => {
            input.value = ""
            toast(files.length + " file" + (files.length === 1 ? "" : "s") + " added")
        })
    })

    if (!Gallery.ready) Gallery.load()
    draw()
}

const cam = {
    stream: null,
    video: null,
    recorder: null,
    chunks: [],
    recording: false,
    mirror: true,
    grid: false,
    timer: 0,
    mode: "photo",
    countdown: null,
    startedAt: 0,
    tick: null
}

const stopCamera = () => {
    if (cam.recorder && cam.recording) {
        try { cam.recorder.stop() } catch (err) { console.warn(err) }
    }
    cam.recording = false
    if (cam.stream) {
        cam.stream.getTracks().forEach((track) => track.stop())
        cam.stream = null
    }
    if (cam.tick) clearInterval(cam.tick)
    cam.tick = null
}

const cameraMessage = (stage, title, text) => {
    let node = stage.querySelector(".cm-msg")
    if (!node) {
        node = document.createElement("div")
        node.className = "cm-msg"
        stage.appendChild(node)
    }
    node.innerHTML = `${ICO.camera}<h3>${esc(title)}</h3><p>${esc(text)}</p>`
}

const renderCamera = (body, win) => {
    body.innerHTML = `
        <div class="cm-wrap">
            <div class="cm-stage is-mirror">
                <video playsinline autoplay muted></video>
                <div class="cm-grid"><span></span><span></span><span></span><span></span></div>
                <div class="cm-rec"><i></i><b>REC 00:00</b></div>
                <div class="cm-flash"></div>
            </div>
            <div class="cm-strip"></div>
            <div class="cm-bar">
                <div class="cm-field">
                    <label for="cmDevice">Camera</label>
                    <select id="cmDevice"><option value="">Default</option></select>
                </div>
                <div class="cm-field">
                    <label for="cmQuality">Quality</label>
                    <select id="cmQuality">
                        <option value="640x480">480p</option>
                        <option value="1280x720" selected>720p</option>
                        <option value="1920x1080">1080p</option>
                    </select>
                </div>
                <div class="cm-field">
                    <label for="cmTimer">Timer</label>
                    <select id="cmTimer">
                        <option value="0" selected>Off</option>
                        <option value="3">3 seconds</option>
                        <option value="10">10 seconds</option>
                    </select>
                </div>
                <span class="cm-spacer"></span>
                <button class="cm-tool is-on" data-act="mirror" title="Mirror">${ICO.mirror}</button>
                <button class="cm-tool" data-act="grid" title="Grid">${ICO.grid}</button>
                <button class="cm-tool" data-act="mode" title="Photo or video">${ICO.video}</button>
                <button class="cm-shutter" data-act="shoot" title="Capture"></button>
            </div>
        </div>
    `

    const stage = body.querySelector(".cm-stage")
    const video = body.querySelector("video")
    const strip = body.querySelector(".cm-strip")
    const recTag = body.querySelector(".cm-rec")
    const flash = body.querySelector(".cm-flash")
    const deviceSelect = body.querySelector("#cmDevice")
    const qualitySelect = body.querySelector("#cmQuality")
    const timerSelect = body.querySelector("#cmTimer")
    const mirrorBtn = body.querySelector('[data-act="mirror"]')
    const gridBtn = body.querySelector('[data-act="grid"]')
    const modeBtn = body.querySelector('[data-act="mode"]')
    const shutter = body.querySelector('[data-act="shoot"]')

    cam.video = video

    const startStream = async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            cameraMessage(stage, "Camera unavailable", "This browser does not expose a camera to the page. Open Tilux OS over https or localhost and allow camera access.")
            shutter.disabled = true
            return
        }
        stopStreamOnly()
        const [width, height] = qualitySelect.value.split("x").map(Number)
        const constraints = {
            video: {
                width: { ideal: width },
                height: { ideal: height },
                deviceId: deviceSelect.value ? { exact: deviceSelect.value } : undefined
            },
            audio: false
        }
        try {
            cam.stream = await navigator.mediaDevices.getUserMedia(constraints)
        } catch (err) {
            cameraMessage(stage, "Camera blocked", "Permission was denied or no camera was found. Allow camera access in the browser prompt and try again.")
            shutter.disabled = true
            return
        }
        const msg = stage.querySelector(".cm-msg")
        if (msg) msg.remove()
        shutter.disabled = false
        video.srcObject = cam.stream
        try { await video.play() } catch (err) { console.warn(err) }
        fillDevices()
    }

    const stopStreamOnly = () => {
        if (cam.stream) {
            cam.stream.getTracks().forEach((track) => track.stop())
            cam.stream = null
        }
    }

    const fillDevices = async () => {
        if (!navigator.mediaDevices.enumerateDevices) return
        try {
            const devices = (await navigator.mediaDevices.enumerateDevices()).filter((device) => device.kind === "videoinput")
            if (devices.length < 2) return
            const current = deviceSelect.value
            deviceSelect.innerHTML = devices.map((device, index) => `<option value="${device.deviceId}">${esc(device.label || "Camera " + (index + 1))}</option>`).join("")
            if (current) deviceSelect.value = current
        } catch (err) {
            console.warn(err)
        }
    }

    const drawStrip = () => {
        const shots = Gallery.items.filter((item) => item.album === "Camera").slice(0, 12)
        if (!shots.length) {
            strip.innerHTML = `<span class="cm-strip-idle">No captures yet. Shots you take appear here and in Gallery.</span>`
            return
        }
        strip.innerHTML = shots.map((item) => item.type === "video"
            ? `<div class="gl-tile" data-open="${item.id}"><video src="${item.url}" muted></video></div>`
            : `<img src="${item.url}" data-open="${item.id}" alt="${esc(item.name)}">`).join("")
    }

    const stampName = (ext) => {
        const d = new Date()
        const pad = (n) => String(n).padStart(2, "0")
        return `TILUX-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.${ext}`
    }

    const shoot = () => {
        if (!cam.video.videoWidth) return
        const canvas = document.createElement("canvas")
        canvas.width = cam.video.videoWidth
        canvas.height = cam.video.videoHeight
        const ctx = canvas.getContext("2d")
        if (cam.mirror) {
            ctx.translate(canvas.width, 0)
            ctx.scale(-1, 1)
        }
        ctx.drawImage(cam.video, 0, 0, canvas.width, canvas.height)
        const data = canvas.toDataURL("image/jpeg", 0.92)
        flash.classList.remove("is-fire")
        void flash.offsetWidth
        flash.classList.add("is-fire")
        Gallery.add({
            type: "image",
            name: stampName("jpg"),
            album: "Camera",
            data,
            w: canvas.width,
            h: canvas.height
        }).then(() => toast("Saved to Gallery"))
    }

    const startRecording = () => {
        if (!cam.stream || typeof MediaRecorder === "undefined") {
            toast("Recording is not supported in this browser")
            return
        }
        const types = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
        const mime = types.find((type) => MediaRecorder.isTypeSupported(type))
        cam.chunks = []
        cam.recorder = new MediaRecorder(cam.stream, mime ? { mimeType: mime } : undefined)
        cam.recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size) cam.chunks.push(ev.data)
        }
        cam.recorder.onstop = () => {
            const blob = new Blob(cam.chunks, { type: cam.recorder.mimeType || "video/webm" })
            cam.chunks = []
            cam.recording = false
            recTag.classList.remove("is-on")
            shutter.classList.remove("is-rec")
            if (cam.tick) clearInterval(cam.tick)
            cam.tick = null
            if (blob.size) {
                Gallery.add({ type: "video", name: stampName("webm"), album: "Camera", data: blob }).then(() => toast("Video saved to Gallery"))
            }
        }
        cam.recorder.start(250)
        cam.recording = true
        cam.startedAt = Date.now()
        recTag.classList.add("is-on")
        shutter.classList.add("is-rec")
        cam.tick = setInterval(() => {
            const secs = Math.floor((Date.now() - cam.startedAt) / 1000)
            const label = String(Math.floor(secs / 60)).padStart(2, "0") + ":" + String(secs % 60).padStart(2, "0")
            recTag.querySelector("b").textContent = "REC " + label
        }, 500)
    }

    const stopRecording = () => {
        if (cam.recorder && cam.recording) cam.recorder.stop()
    }

    const shootWithTimer = () => {
        if (!cam.timer) {
            if (cam.mode === "video") {
                cam.recording ? stopRecording() : startRecording()
            } else {
                shoot()
            }
            return
        }
        let left = cam.timer
        const overlay = document.createElement("div")
        overlay.className = "cm-count"
        overlay.textContent = left
        stage.appendChild(overlay)
        shutter.disabled = true
        cam.countdown = setInterval(() => {
            left -= 1
            if (left <= 0) {
                clearInterval(cam.countdown)
                cam.countdown = null
                overlay.remove()
                shutter.disabled = false
                if (cam.mode === "video") startRecording()
                else shoot()
                return
            }
            overlay.textContent = left
        }, 1000)
    }

    mirrorBtn.addEventListener("click", () => {
        cam.mirror = !cam.mirror
        mirrorBtn.classList.toggle("is-on", cam.mirror)
        stage.classList.toggle("is-mirror", cam.mirror)
    })

    gridBtn.addEventListener("click", () => {
        cam.grid = !cam.grid
        gridBtn.classList.toggle("is-on", cam.grid)
        stage.querySelector(".cm-grid").classList.toggle("is-on", cam.grid)
    })

    modeBtn.addEventListener("click", () => {
        cam.mode = cam.mode === "photo" ? "video" : "photo"
        modeBtn.classList.toggle("is-on", cam.mode === "video")
        modeBtn.innerHTML = cam.mode === "photo" ? ICO.video : ICO.image
        shutter.title = cam.mode === "photo" ? "Take photo" : "Start or stop recording"
        toast(cam.mode === "photo" ? "Photo mode" : "Video mode")
    })

    shutter.addEventListener("click", shootWithTimer)
    qualitySelect.addEventListener("change", startStream)
    deviceSelect.addEventListener("change", startStream)
    timerSelect.addEventListener("change", () => {
        cam.timer = Number(timerSelect.value) || 0
    })

    strip.addEventListener("click", (ev) => {
        const target = ev.target.closest("[data-open]")
        if (!target) return
        const id = target.dataset.open
        galleryFilter = "all"
        openLightbox(id)
    })

    const unsubscribe = Gallery.subscribe(drawStrip)
    win.onCleanup(unsubscribe)
    Gallery.load().then(drawStrip)
    drawStrip()
    startStream()
}

const defaultFs = () => ({
    "/": { type: "dir" },
    "/home": { type: "dir" },
    "/home/tilux": { type: "dir" },
    "/home/tilux/Documents": { type: "dir" },
    "/home/tilux/Pictures": { type: "dir" },
    "/home/tilux/Pictures/welcome.txt": { type: "file", content: "Welcome to Tilux OS.\nType help to list every command.\n" },
    "/home/tilux/notes.md": { type: "file", content: "Gallery saves every shot you take with the Camera app.\nTry the terminal command: gallery\n" },
    "/etc": { type: "dir" },
    "/etc/os-release": { type: "file", content: "NAME=FIELD Tilux OS\nVERSION=1.1\nID=tiluxos\n" }
})

const FS = {
    data: null,
    cwd: "/home/tilux",
    load() {
        try {
            const stored = JSON.parse(localStorage.getItem(FS_KEY) || "null")
            if (stored && stored.data) {
                this.data = stored.data
                this.cwd = stored.cwd || "/home/tilux"
                return
            }
        } catch (err) {
            console.warn(err)
        }
        this.data = defaultFs()
        this.save()
    },
    save() {
        localStorage.setItem(FS_KEY, JSON.stringify({ data: this.data, cwd: this.cwd }))
    },
    resolve(input, base) {
        const start = base !== undefined ? base : this.cwd
        let raw = String(input || "").trim()
        if (!raw) return start
        if (raw === "~") return "/home/tilux"
        if (raw.startsWith("~/")) raw = "/home/tilux/" + raw.slice(2)
        const parts = (raw.startsWith("/") ? raw : start + "/" + raw).split("/")
        const out = []
        parts.forEach((part) => {
            if (!part || part === ".") return
            if (part === "..") {
                out.pop()
                return
            }
            out.push(part)
        })
        return "/" + out.join("/")
    },
    parent(path) {
        const idx = path.lastIndexOf("/")
        return idx <= 0 ? "/" : path.slice(0, idx)
    },
    base(path) {
        const idx = path.lastIndexOf("/")
        return idx < 0 ? path : path.slice(idx + 1)
    },
    exists(path) {
        return Object.prototype.hasOwnProperty.call(this.data, path)
    },
    children(path) {
        const prefix = path === "/" ? "/" : path + "/"
        return Object.keys(this.data).filter((key) => {
            if (!key.startsWith(prefix) || key === path) return false
            const rest = key.slice(prefix.length)
            return rest.length > 0 && !rest.includes("/")
        }).sort()
    },
    isDir(path) {
        return this.exists(path) && this.data[path].type === "dir"
    }
}

const termState = { root: null, input: null, scroll: null, prompt: null, hist: [], at: -1 }

const termPrint = (text, cls) => {
    if (!termState.scroll) return
    const line = document.createElement("div")
    line.className = "tm-line" + (cls ? " " + cls : "")
    line.textContent = text
    termState.scroll.appendChild(line)
    termState.scroll.scrollTop = termState.scroll.scrollHeight
}

const termPrintBlock = (rows) => {
    rows.forEach((row) => {
        if (typeof row === "string") return termPrint(row)
        termPrint(row.t, row.c)
    })
}

const TERM_COMMANDS = {
    help: {
        about: "List every available command",
        run: () => [
            { t: "Tilux OS shell commands", c: "tm-accent" },
            "help                 this list",
            "ls [path]            list a directory",
            "cd <path>            change directory",
            "pwd                  print working directory",
            "cat <file>           print a file",
            "touch <file>         create an empty file",
            "mkdir <dir>          create a directory",
            "echo <text>          print text",
            "rm <path>            remove file or folder",
            "cp <from> <to>       copy a file",
            "mv <from> <to>       move or rename",
            "tree [path]          show the folder tree",
            "grep <text> <file>   search inside a file",
            "head <file> [n]      first lines of a file",
            "tail <file> [n]      last lines of a file",
            "wc <file>            count lines and characters",
            "calc <expression>    evaluate math",
            "sys                  live system readings",
            "neofetch             system summary",
            "whoami / hostname    identity",
            "uname / date         system info",
            "uptime               session uptime",
            "apps                 installed apps",
            "open <app>           launch an app",
            "gallery / camera     launch an app",
            "settings             open settings",
            "accent <name|hex>    change accent color",
            "history              command history",
            "clear                clear the screen",
            "exit                 close the terminal"
        ]
    },
    clear: {
        run: () => {
            if (termState.scroll) termState.scroll.innerHTML = ""
            return []
        }
    },
    pwd: { run: () => [FS.cwd] },
    ls: {
        run: (args) => {
            const target = FS.resolve(args[0])
            if (!FS.exists(target)) return [{ t: "ls: cannot access " + target, c: "tm-err" }]
            if (!FS.isDir(target)) return [FS.base(target)]
            const kids = FS.children(target)
            if (!kids.length) return [{ t: "(empty)", c: "tm-dim" }]
            return kids.map((key) => {
                const name = FS.base(key)
                return FS.isDir(key)
                    ? { t: name + "/", c: "tm-accent" }
                    : { t: name }
            })
        }
    },
    cd: {
        run: (args) => {
            const target = FS.resolve(args[0] || "/home/tilux")
            if (!FS.exists(target)) return [{ t: "cd: no such directory: " + target, c: "tm-err" }]
            if (!FS.isDir(target)) return [{ t: "cd: not a directory: " + target, c: "tm-err" }]
            FS.cwd = target
            FS.save()
            return []
        }
    },
    cat: {
        run: (args) => {
            if (!args[0]) return [{ t: "cat: missing file name", c: "tm-err" }]
            const target = FS.resolve(args[0])
            if (!FS.exists(target)) return [{ t: "cat: no such file: " + target, c: "tm-err" }]
            if (FS.isDir(target)) return [{ t: "cat: " + target + " is a directory", c: "tm-err" }]
            return String(FS.data[target].content || "").split("\n")
        }
    },
    touch: {
        run: (args) => {
            if (!args[0]) return [{ t: "touch: missing file name", c: "tm-err" }]
            const target = FS.resolve(args[0])
            if (!FS.exists(target)) FS.data[target] = { type: "file", content: "" }
            FS.save()
            return []
        }
    },
    mkdir: {
        run: (args) => {
            if (!args[0]) return [{ t: "mkdir: missing folder name", c: "tm-err" }]
            const target = FS.resolve(args[0])
            if (FS.exists(target)) return [{ t: "mkdir: already exists: " + target, c: "tm-err" }]
            const parts = target.split("/").filter(Boolean)
            let walk = ""
            parts.forEach((part) => {
                walk += "/" + part
                if (!FS.exists(walk)) FS.data[walk] = { type: "dir" }
            })
            FS.save()
            return []
        }
    },
    echo: {
        run: (args) => [args.join(" ")]
    },
    rm: {
        run: (args) => {
            if (!args[0]) return [{ t: "rm: missing path", c: "tm-err" }]
            const target = FS.resolve(args[0])
            if (!FS.exists(target)) return [{ t: "rm: no such path: " + target, c: "tm-err" }]
            Object.keys(FS.data).forEach((key) => {
                if (key === target || key.startsWith(target + "/")) delete FS.data[key]
            })
            FS.save()
            return []
        }
    },
    cp: {
        run: (args) => {
            if (args.length < 2) return [{ t: "cp: usage cp <from> <to>", c: "tm-err" }]
            const from = FS.resolve(args[0])
            let to = FS.resolve(args[1])
            if (!FS.exists(from)) return [{ t: "cp: no such file: " + from, c: "tm-err" }]
            if (FS.isDir(from)) return [{ t: "cp: folders are not supported", c: "tm-err" }]
            if (FS.isDir(to)) to = to + "/" + FS.base(from)
            FS.data[to] = { type: "file", content: FS.data[from].content }
            FS.save()
            return []
        }
    },
    mv: {
        run: (args) => {
            if (args.length < 2) return [{ t: "mv: usage mv <from> <to>", c: "tm-err" }]
            const from = FS.resolve(args[0])
            let to = FS.resolve(args[1])
            if (!FS.exists(from)) return [{ t: "mv: no such path: " + from, c: "tm-err" }]
            if (FS.isDir(to)) to = to + "/" + FS.base(from)
            FS.data[to] = FS.data[from]
            delete FS.data[from]
            FS.save()
            return []
        }
    },
    tree: {
        run: (args) => {
            const root = FS.resolve(args[0])
            if (!FS.isDir(root)) return [{ t: "tree: not a directory: " + root, c: "tm-err" }]
            const rows = [{ t: root, c: "tm-accent" }]
            const walk = (path, depth) => {
                FS.children(path).forEach((key) => {
                    const isDir = FS.isDir(key)
                    rows.push("  ".repeat(depth) + (isDir ? "  " + FS.base(key) + "/" : "  " + FS.base(key)))
                    if (isDir) walk(key, depth + 1)
                })
            }
            walk(root, 1)
            return rows
        }
    },
    grep: {
        run: (args) => {
            if (args.length < 2) return [{ t: "grep: usage grep <text> <file>", c: "tm-err" }]
            const needle = args[0].toLowerCase()
            const target = FS.resolve(args[1])
            if (!FS.exists(target)) return [{ t: "grep: no such file: " + target, c: "tm-err" }]
            const rows = String(FS.data[target].content || "").split("\n")
                .map((line, index) => ({ line, index }))
                .filter((entry) => entry.line.toLowerCase().includes(needle))
            if (!rows.length) return [{ t: "(no matches)", c: "tm-dim" }]
            return rows.map((entry) => entry.index + 1 + ": " + entry.line)
        }
    },
    head: {
        run: (args) => TERM_COMMANDS.sliceFile(args, true)
    },
    tail: {
        run: (args) => TERM_COMMANDS.sliceFile(args, false)
    },
    sliceFile: (args, fromTop) => {
        if (!args[0]) return [{ t: "missing file name", c: "tm-err" }]
        const target = FS.resolve(args[0])
        if (!FS.exists(target)) return [{ t: "no such file: " + target, c: "tm-err" }]
        const count = Number(args[1]) || 5
        const lines = String(FS.data[target].content || "").split("\n")
        return fromTop ? lines.slice(0, count) : lines.slice(-count)
    },
    wc: {
        run: (args) => {
            if (!args[0]) return [{ t: "wc: missing file name", c: "tm-err" }]
            const target = FS.resolve(args[0])
            if (!FS.exists(target)) return [{ t: "wc: no such file: " + target, c: "tm-err" }]
            const text = String(FS.data[target].content || "")
            return [text.split("\n").length + " lines, " + text.length + " characters"]
        }
    },
    whoami: { run: () => [window.userPath || "tilux"] },
    hostname: { run: () => ["tiluxos"] },
    uname: { run: () => ["TiluxOS 1.1 browser edition"] },
    date: { run: () => [new Date().toString()] },
    uptime: {
        run: () => {
            const secs = Math.floor((Date.now() - (window.__tiluxBoot || Date.now())) / 1000)
            const mins = Math.floor(secs / 60)
            return ["up " + mins + " min " + (secs % 60) + " sec"]
        }
    },
    sys: {
        run: () => {
            const read = (id) => {
                const node = document.getElementById(id)
                return node ? node.textContent.trim() : "n/a"
            }
            const battery = document.querySelector(".batteryStatus")
            return [
                { t: "System monitor", c: "tm-accent" },
                "cpu      " + read("cpu"),
                "memory   " + read("ram"),
                "swap     " + read("swap"),
                "battery  " + (battery ? battery.textContent.trim() : "n/a"),
                "viewport " + window.innerWidth + " x " + window.innerHeight
            ]
        }
    },
    neofetch: {
        run: () => {
            const read = (id) => {
                const node = document.getElementById(id)
                return node ? node.textContent.trim() : "n/a"
            }
            return [
                { t: "Tilux OS 1.1", c: "tm-accent" },
                "kernel   browser edition",
                "shell    tilux-sh",
                "user     " + (window.userPath || "tilux"),
                "cpu      " + read("cpu"),
                "memory   " + read("ram"),
                "gallery  " + Gallery.items.length + " items",
                "accent   " + prefs.accent
            ]
        }
    },
    calc: {
        run: (args) => {
            const expr = args.join(" ")
            if (!expr) return [{ t: "calc: usage calc 12 * 4", c: "tm-err" }]
            if (!/^[\d\s+\-*/().%^]+$/.test(expr)) return [{ t: "calc: only numbers and + - * / ( ) % are allowed", c: "tm-err" }]
            try {
                const result = Function('"use strict";return (' + expr.replace(/\^/g, "**") + ")")()
                if (typeof result !== "number" || !isFinite(result)) return [{ t: "calc: not a number", c: "tm-err" }]
                return [expr + " = " + result]
            } catch (err) {
                return [{ t: "calc: invalid expression", c: "tm-err" }]
            }
        }
    },
    apps: {
        run: () => {
            const rows = [{ t: "Installed apps", c: "tm-accent" }]
            Object.keys(APPS).forEach((key) => {
                rows.push(key.padEnd(10) + APPS[key].title)
            })
            rows.push("settings   Settings")
            return rows
        }
    },
    open: {
        run: (args) => {
            const name = (args[0] || "").toLowerCase()
            if (name === "settings") {
                if (typeof window.settings === "function") window.settings()
                return [{ t: "opening settings", c: "tm-ok" }]
            }
            if (APPS[name]) {
                OS.open(name)
                return [{ t: "opening " + name, c: "tm-ok" }]
            }
            return [{ t: "open: unknown app. try: " + Object.keys(APPS).join(", ") + ", settings", c: "tm-err" }]
        }
    },
    gallery: { run: () => { OS.open("gallery"); return [{ t: "opening gallery", c: "tm-ok" }] } },
    camera: { run: () => { OS.open("camera"); return [{ t: "opening camera", c: "tm-ok" }] } },
    settings: {
        run: () => {
            if (typeof window.settings === "function") window.settings()
            return [{ t: "opening settings", c: "tm-ok" }]
        }
    },
    accent: {
        run: (args) => {
            const named = { blue: "#5b8cff", violet: "#a78bfa", emerald: "#34d399", amber: "#fbbf24", rose: "#fb7185", cyan: "#22d3ee" }
            const value = (args[0] || "").toLowerCase()
            const hex = named[value] || (/^#[0-9a-f]{3,6}$/i.test(value) ? value : null)
            if (!hex) return [{ t: "accent: use blue, violet, emerald, amber, rose, cyan or a hex color", c: "tm-err" }]
            prefs.accent = hex
            savePrefs()
            applyPrefs()
            return [{ t: "accent set to " + hex, c: "tm-ok" }]
        }
    },
    history: {
        run: () => {
            if (!termState.hist.length) return [{ t: "(no history)", c: "tm-dim" }]
            return termState.hist.slice(-30).map((line, index) => String(index + 1).padStart(3, " ") + "  " + line)
        }
    },
    sudo: {
        run: (args) => {
            if (!args.length) return [{ t: "sudo: what would you like to run?", c: "tm-err" }]
            return [{ t: "sudo: " + (window.userPath || "tilux") + " is already the proud owner of this desktop", c: "tm-warn" }]
        }
    },
    exit: {
        run: () => {
            const win = W.wins.get("terminal")
            if (win) win.close()
            return []
        }
    }
}

const termRun = (line) => {
    const trimmed = line.trim()
    termPrint((window.userPath || "tilux") + "@tiluxos:" + FS.cwd + "$ " + trimmed, "tm-dim")
    if (!trimmed) return
    termState.hist.push(trimmed)
    if (termState.hist.length > 200) termState.hist.shift()
    localStorage.setItem(HIST_KEY, JSON.stringify(termState.hist.slice(-100)))
    termState.at = termState.hist.length
    const parts = trimmed.split(/\s+/)
    const name = parts[0].toLowerCase()
    const args = parts.slice(1)
    if (!Object.prototype.hasOwnProperty.call(TERM_COMMANDS, name)) {
        const guess = Object.keys(TERM_COMMANDS).find((key) => key.startsWith(name))
        termPrint("tilux-sh: command not found: " + name + (guess ? ". Did you mean " + guess + "?" : ""), "tm-err")
        return
    }
    try {
        const rows = TERM_COMMANDS[name].run(args)
        if (Array.isArray(rows)) termPrintBlock(rows)
    } catch (err) {
        termPrint("error: " + err.message, "tm-err")
    }
}

const renderTerminal = (body) => {
    body.innerHTML = `
        <div class="tm-wrap">
            <div class="tm-scroll"></div>
            <div class="tm-in">
                <span class="tm-in-prompt"><b>${esc(window.userPath || "tilux")}@tiluxos</b>:<span class="tm-cwd"></span>$</span>
                <input class="tm-input" spellcheck="false" autocomplete="off" aria-label="Terminal input">
            </div>
            <div class="tm-hints"></div>
        </div>
    `
    const scroll = body.querySelector(".tm-scroll")
    const input = body.querySelector(".tm-input")
    const cwd = body.querySelector(".tm-cwd")
    const hints = body.querySelector(".tm-hints")

    termState.scroll = scroll
    termState.input = input
    termState.hist = JSON.parse(localStorage.getItem(HIST_KEY) || "[]")
    termState.at = termState.hist.length

    const syncCwd = () => {
        cwd.textContent = FS.cwd
    }

    FS.load()
    syncCwd()

    termPrint("Tilux OS 1.1 shell", "tm-accent")
    termPrint("Type help for the command list. Tab completes, up and down walks history.", "tm-dim")
    termPrint("")

    const quick = ["help", "ls", "tree", "sys", "neofetch", "gallery", "camera", "accent cyan"]
    hints.innerHTML = quick.map((cmd) => `<button class="tm-hint" data-cmd="${esc(cmd)}">${esc(cmd)}</button>`).join("")
    hints.addEventListener("click", (ev) => {
        const hint = ev.target.closest("[data-cmd]")
        if (!hint) return
        input.value = hint.dataset.cmd
        input.focus()
    })

    const complete = () => {
        const value = input.value
        if (value.includes(" ") && value.trim().indexOf(" ") > 0) {
            const parts = value.split(/\s+/)
            const last = parts[parts.length - 1]
            const dirPath = last.includes("/") ? FS.resolve(last.slice(0, last.lastIndexOf("/") + 1)) : FS.cwd
            if (!FS.isDir(dirPath)) return
            const options = FS.children(dirPath).map((key) => FS.base(key))
            const matches = options.filter((name) => name.startsWith(FS.base(last) || ""))
            if (matches.length === 1) {
                parts[parts.length - 1] = last.slice(0, last.lastIndexOf("/") + 1) + matches[0]
                input.value = parts.join(" ")
            } else if (matches.length > 1) {
                termPrint(matches.join("   "), "tm-dim")
            }
            return
        }
        const matches = Object.keys(TERM_COMMANDS).filter((key) => key.startsWith(value))
        if (matches.length === 1) {
            input.value = matches[0] + " "
            return
        }
        if (matches.length > 1) termPrint(matches.join("   "), "tm-dim")
    }

    input.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
            const value = input.value
            input.value = ""
            termRun(value)
            syncCwd()
            scroll.scrollTop = scroll.scrollHeight
            return
        }
        if (ev.key === "Tab") {
            ev.preventDefault()
            complete()
            return
        }
        if (ev.key === "ArrowUp") {
            ev.preventDefault()
            if (termState.at > 0) {
                termState.at -= 1
                input.value = termState.hist[termState.at] || ""
            }
            return
        }
        if (ev.key === "ArrowDown") {
            ev.preventDefault()
            if (termState.at < termState.hist.length - 1) {
                termState.at += 1
                input.value = termState.hist[termState.at] || ""
            } else {
                termState.at = termState.hist.length
                input.value = ""
            }
            return
        }
        if (ev.key === "l" && ev.ctrlKey) {
            ev.preventDefault()
            scroll.innerHTML = ""
            return
        }
        if (ev.key === "c" && ev.ctrlKey) {
            ev.preventDefault()
            input.value = ""
        }
    })

    body.addEventListener("click", () => input.focus())
    setTimeout(() => input.focus(), 60)
}

const APPS = {
    gallery: { id: "gallery", title: "Gallery", icon: ICO.gallery, w: 940, h: 620, render: renderGallery },
    camera: { id: "camera", title: "Camera", icon: ICO.camera, w: 880, h: 660, render: renderCamera, onClose: stopCamera },
    terminal: { id: "terminal", title: "Terminal", icon: ICO.terminal, w: 840, h: 520, render: renderTerminal }
}

const rgbToHsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2
    const d = max - min
    if (!d) return [0, 0, l]
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    let h
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
    else if (max === g) h = ((b - r) / d + 2) / 6
    else h = ((r - g) / d + 4) / 6
    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)]
}

const hslToCss = (h, s, l) => `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`

const Ambient = {
    node: null,
    last: "",
    attach() {
        if (this.node) return
        const node = document.createElement("div")
        node.id = "tw-ambient"
        document.body.insertBefore(node, document.body.firstChild)
        this.node = node
        this.sync()
        if (typeof MutationObserver === "function") {
            new MutationObserver(() => this.sync()).observe(document.body, { attributes: true, attributeFilter: ["style", "class"] })
        }
    },
    currentSrc() {
        const bg = getComputedStyle(document.body).backgroundImage || ""
        const match = bg.match(/url\("?([^"\)]+)"?\)/)
        return match ? match[1] : ""
    },
    sync() {
        const src = this.currentSrc()
        if (!src || src === this.last) return
        this.last = src
        const img = new Image()
        img.crossOrigin = "anonymous"
        img.onload = () => this.tint(img)
        img.onerror = () => this.tint(null)
        img.src = src
    },
    tint(img) {
        let main = "#3b5bdb"
        let alt = "#7c3aed"
        if (img) {
            try {
                const canvas = document.createElement("canvas")
                canvas.width = 48
                canvas.height = 27
                const ctx = canvas.getContext("2d")
                ctx.drawImage(img, 0, 0, 48, 27)
                const data = ctx.getImageData(0, 0, 48, 27).data
                let r = 0
                let g = 0
                let b = 0
                let n = 0
                for (let i = 0; i < data.length; i += 4) {
                    r += data[i]
                    g += data[i + 1]
                    b += data[i + 2]
                    n++
                }
                const [h, s] = rgbToHsl(r / n, g / n, b / n)
                main = hslToCss(h, Math.min(78, Math.max(44, s)), 56)
                alt = hslToCss((h + 58) % 360, Math.min(74, Math.max(38, s)), 50)
            } catch (err) {
                main = "#3b5bdb"
                alt = "#7c3aed"
            }
        }
        document.documentElement.style.setProperty("--amb-1", main)
        document.documentElement.style.setProperty("--amb-2", alt)
    }
}

const PAL_ICO = {
    dock: svg('<rect x="3" y="4" width="18" height="15" rx="3"/><path d="M3 15h18"/><path d="M8 19v2M12 19v2M16 19v2"/>'),
    motion: svg('<path d="M3 12h4l3-7 4 14 3-6h4"/>'),
    accent: svg('<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/>')
}

const Palette = {
    node: null,
    input: null,
    list: null,
    rows: [],
    at: 0,
    build() {
        if (this.node) return
        const node = document.createElement("div")
        node.id = "tw-palette"
        node.className = "pal"
        node.innerHTML = `
            <div class="pal-panel" role="dialog" aria-label="Command palette">
                <div class="pal-head">
                    ${svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>')}
                    <input class="pal-input" placeholder="Search apps and actions" spellcheck="false" autocomplete="off">
                    <kbd class="pal-kbd">esc</kbd>
                </div>
                <div class="pal-list" role="listbox"></div>
                <div class="pal-foot">
                    <span><kbd>enter</kbd> run</span>
                    <span><kbd>up</kbd><kbd>down</kbd> browse</span>
                    <span><kbd>ctrl</kbd><kbd>k</kbd> toggle</span>
                </div>
            </div>
        `
        document.body.appendChild(node)
        this.node = node
        this.input = node.querySelector(".pal-input")
        this.list = node.querySelector(".pal-list")
        node.addEventListener("pointerdown", (ev) => {
            if (ev.target === node) this.close()
            else if (document.activeElement !== this.input) this.input.focus()
        })
        this.input.addEventListener("input", () => this.render())
        this.input.addEventListener("keydown", (ev) => {
            if (ev.key === "ArrowDown") {
                ev.preventDefault()
                this.step(1)
            } else if (ev.key === "ArrowUp") {
                ev.preventDefault()
                this.step(-1)
            } else if (ev.key === "Enter") {
                ev.preventDefault()
                this.run()
            } else if (ev.key === "Escape") {
                ev.preventDefault()
                this.close()
            }
        })
        this.list.addEventListener("click", (ev) => {
            const row = ev.target.closest("[data-row]")
            if (!row) return
            this.at = Number(row.dataset.row)
            this.run()
        })
        this.list.addEventListener("pointermove", (ev) => {
            const row = ev.target.closest("[data-row]")
            if (!row) return
            const idx = Number(row.dataset.row)
            if (idx === this.at) return
            this.at = idx
            this.paint()
        })
        document.addEventListener("keydown", (ev) => {
            if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ev.key.toLowerCase() === "k") {
                ev.preventDefault()
                this.toggle()
            } else if (ev.key === "Escape" && this.isOpen()) {
                this.close()
            }
        })
    },
    isOpen() {
        return !!this.node && this.node.classList.contains("is-on")
    },
    toggle() {
        if (this.isOpen()) this.close()
        else this.open()
    },
    open() {
        this.build()
        this.at = 0
        this.input.value = ""
        this.render()
        this.node.classList.add("is-on")
        this.input.focus()
        requestAnimationFrame(() => {
            if (this.isOpen() && document.activeElement !== this.input) this.input.focus()
        })
    },
    close() {
        if (!this.node) return
        this.node.classList.remove("is-on")
        this.input.blur()
    },
    items() {
        const acc = ACCENTS.find((a) => a.hex.toLowerCase() === String(prefs.accent).toLowerCase())
        const next = ACCENTS[(ACCENTS.indexOf(acc) + 1) % ACCENTS.length]
        const actions = [
            { label: "Gallery", hint: "Photos and clips", group: "Apps", icon: ICO.gallery, run: () => OS.open("gallery") },
            { label: "Camera", hint: "Capture from the webcam", group: "Apps", icon: ICO.camera, run: () => OS.open("camera") },
            { label: "Terminal", hint: "Run shell commands", group: "Apps", icon: ICO.terminal, run: () => OS.open("terminal") },
            { label: "All apps", hint: "Open the app menu", group: "System", icon: ICO.launcher, run: () => { if (typeof window.menu === "function") window.menu() } },
            { label: "Settings", hint: "Appearance, dock and accent", group: "System", icon: ICO.settings, run: () => { if (typeof window.settings === "function") window.settings() } },
            { label: prefs.dock ? "Hide dock" : "Show dock", hint: "Toggle the dock bar", group: "Actions", icon: PAL_ICO.dock, run: () => { prefs.dock = !prefs.dock; savePrefs(); applyPrefs() } },
            { label: prefs.motion ? "Reduce motion" : "Restore motion", hint: "Toggle window animations", group: "Actions", icon: PAL_ICO.motion, run: () => { prefs.motion = !prefs.motion; savePrefs(); applyPrefs() } },
            { label: "Cycle accent", hint: "Next colour: " + next.name, group: "Actions", icon: PAL_ICO.accent, run: () => { prefs.accent = next.hex; savePrefs(); applyPrefs() } },
            { label: "Close all windows", hint: "Clear the desktop", group: "Actions", icon: ICO.close, run: () => Array.from(W.wins.values()).forEach((w) => w.close()) }
        ]
        const open = Array.from(W.wins.values()).map((w) => ({
            label: w.app.title,
            hint: "Jump to open window",
            group: "Windows",
            icon: w.app.icon,
            run: () => w.restore()
        }))
        return open.concat(actions)
    },
    render() {
        const q = this.input.value.trim().toLowerCase()
        const scored = this.items().map((item) => {
            if (!q) return { item, score: 0 }
            const hay = (item.label + " " + item.hint + " " + item.group).toLowerCase()
            const idx = hay.indexOf(q)
            if (idx === -1) return null
            return { item, score: idx + (item.label.toLowerCase().startsWith(q) ? 0 : 6) }
        }).filter(Boolean).sort((a, b) => a.score - b.score)
        this.rows = scored.map((s) => s.item)
        if (this.at >= this.rows.length) this.at = Math.max(0, this.rows.length - 1)
        if (!this.rows.length) {
            this.list.innerHTML = '<div class="pal-empty">Nothing matches that search</div>'
            return
        }
        this.list.innerHTML = this.rows.map((item, i) => `
            <button class="pal-row${i === this.at ? " is-sel" : ""}" data-row="${i}" role="option">
                <span class="pal-row-ico">${item.icon}</span>
                <span class="pal-row-text"><strong>${esc(item.label)}</strong><span>${esc(item.hint)}</span></span>
                <span class="pal-row-group">${esc(item.group)}</span>
            </button>`).join("")
    },
    paint() {
        this.list.querySelectorAll("[data-row]").forEach((row) => {
            row.classList.toggle("is-sel", Number(row.dataset.row) === this.at)
        })
        const active = this.list.querySelector(".is-sel")
        if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" })
    },
    step(delta) {
        if (!this.rows.length) return
        this.at = (this.at + delta + this.rows.length) % this.rows.length
        this.paint()
    },
    run() {
        const item = this.rows[this.at]
        if (!item) return
        this.close()
        item.run()
    }
}

const OS = {
    open(id) {
        const app = APPS[id]
        if (!app) return null
        const existing = W.wins.get(id)
        if (existing) {
            existing.restore()
            return existing
        }
        return createWindow(app)
    },
    close(id) {
        const win = W.wins.get(id)
        if (win) win.close()
    },
    boot() {
        if (!document.getElementById("tw-layer")) {
            const layer = document.createElement("div")
            layer.id = "tw-layer"
            document.body.appendChild(layer)
        }
        buildDock()
        injectSettingsSections()
        applyPrefs()
        Ambient.attach()
        Palette.build()
        Gallery.load()
        window.addEventListener("resize", () => {
            W.wins.forEach((win) => win.reflow())
        })
    }
}

const buildDock = () => {
    const existing = document.getElementById("tw-dock")
    if (existing) existing.remove()
    const dock = document.createElement("div")
    dock.id = "tw-dock"
    dock.className = "tw-dock"
    dock.innerHTML = `
        <button class="tw-dock-btn" data-dock="launcher"><span class="tw-dock-tip">All apps</span>${ICO.launcher}</button>
        <button class="tw-dock-btn" data-dock="gallery"><span class="tw-dock-tip">Gallery</span>${ICO.gallery}</button>
        <button class="tw-dock-btn" data-dock="camera"><span class="tw-dock-tip">Camera</span>${ICO.camera}</button>
        <button class="tw-dock-btn" data-dock="terminal"><span class="tw-dock-tip">Terminal</span>${ICO.terminal}</button>
        <button class="tw-dock-btn" data-dock="settings"><span class="tw-dock-tip">Settings</span>${ICO.settings}</button>
    `
    document.body.appendChild(dock)

    dock.addEventListener("click", (ev) => {
        const btn = ev.target.closest("[data-dock]")
        if (!btn) return
        const key = btn.dataset.dock
        if (key === "launcher") {
            if (typeof window.menu === "function") window.menu()
            return
        }
        if (key === "settings") {
            if (typeof window.settings === "function") window.settings()
            return
        }
        OS.open(key)
    })

    const sync = () => {
        dock.querySelectorAll("[data-dock]").forEach((btn) => {
            const key = btn.dataset.dock
            const win = W.wins.get(key)
            btn.classList.toggle("is-open", !!win)
        })
    }

    const buttons = Array.from(dock.querySelectorAll(".tw-dock-btn"))
    const release = () => {
        buttons.forEach((btn) => {
            btn.style.removeProperty("--dock-scale")
            btn.style.removeProperty("--dock-lift")
        })
    }
    dock.addEventListener("pointermove", (ev) => {
        if (!prefs.motion) return
        buttons.forEach((btn) => {
            const r = btn.getBoundingClientRect()
            const dist = Math.abs(ev.clientX - (r.left + r.width / 2))
            const falloff = Math.max(0, 1 - dist / 120)
            btn.style.setProperty("--dock-scale", (1 + falloff * 0.24).toFixed(3))
            btn.style.setProperty("--dock-lift", (-2 - falloff * 8).toFixed(1) + "px")
        })
    })
    dock.addEventListener("pointerleave", release)
    dock.addEventListener("pointercancel", release)

    document.addEventListener("tw:windows", sync)
    sync()
    applyPrefs()
}

const ACCENTS = [
    { name: "Blue", hex: "#5b8cff" },
    { name: "Violet", hex: "#a78bfa" },
    { name: "Emerald", hex: "#34d399" },
    { name: "Amber", hex: "#fbbf24" },
    { name: "Rose", hex: "#fb7185" },
    { name: "Cyan", hex: "#22d3ee" }
]

const settingsNav = (active) => {
    document.querySelectorAll(".settingsSection").forEach((section) => {
        section.style.background = "transparent"
    })
    const node = document.getElementById(active)
    if (node) node.style.background = "#acaeca38"
}

const stRow = (title, note, control) => `
    <div class="st-row">
        <div class="st-row-text"><strong>${esc(title)}</strong><span>${esc(note)}</span></div>
        ${control}
    </div>
`

window.accentSection = () => {
    settingsNav("accentSection")
    const content = document.getElementById("settingsContent")
    if (!content) return
    content.innerHTML = `
        <h2>Accent color</h2>
        <div class="st-swatch-row">
            ${ACCENTS.map((item) => `<button class="st-swatch ${item.hex === prefs.accent ? "is-active" : ""}" data-hex="${item.hex}" title="${item.name}" style="background:${item.hex}"></button>`).join("")}
        </div>
        <div class="st-note">The accent paints the dock indicator, active tabs, terminal prompt and focus outlines across every window.</div>
    `
    content.querySelectorAll("[data-hex]").forEach((swatch) => {
        swatch.addEventListener("click", () => {
            prefs.accent = swatch.dataset.hex
            savePrefs()
            applyPrefs()
            content.querySelectorAll(".st-swatch").forEach((node) => node.classList.toggle("is-active", node === swatch))
            toast("Accent updated")
        })
    })
}

window.dockSection = () => {
    settingsNav("dockSection")
    const content = document.getElementById("settingsContent")
    if (!content) return
    content.innerHTML = `
        <h2>Dock</h2>
        ${stRow("Show the dock", "Keep the launcher bar pinned to the bottom of the desktop.", `<button class="st-switch ${prefs.dock ? "is-on" : ""}" data-toggle="dock"></button>`)}
        ${stRow("Glass blur", "How much the windows and dock frost the wallpaper behind them.", `<input class="st-range" type="range" min="0" max="40" step="1" value="${prefs.blur}" data-range="blur">`)}
        ${stRow("Window animations", "Scale and fade when windows open or close.", `<button class="st-switch ${prefs.motion ? "is-on" : ""}" data-toggle="motion"></button>`)}
        <div class="st-note">Windows can be dragged by the title bar, resized from the corner, snapped to the top edge, or maximized with a double click.</div>
    `
    content.querySelector('[data-toggle="dock"]').addEventListener("click", (ev) => {
        prefs.dock = !prefs.dock
        savePrefs()
        applyPrefs()
        ev.currentTarget.classList.toggle("is-on", prefs.dock)
    })
    content.querySelector('[data-toggle="motion"]').addEventListener("click", (ev) => {
        prefs.motion = !prefs.motion
        savePrefs()
        applyPrefs()
        ev.currentTarget.classList.toggle("is-on", prefs.motion)
    })
    content.querySelector('[data-range="blur"]').addEventListener("input", (ev) => {
        prefs.blur = Number(ev.target.value)
        savePrefs()
        applyPrefs()
    })
}

window.storageSection = () => {
    settingsNav("storageSection")
    const content = document.getElementById("settingsContent")
    if (!content) return
    const paint = () => {
        const shots = Gallery.items.filter((item) => item.album === "Camera").length
        content.innerHTML = `
            <h2>Storage</h2>
            <div class="st-stat">
                <div><strong>${Gallery.items.length}</strong><span>Gallery items</span></div>
                <div><strong>${shots}</strong><span>Captures</span></div>
                <div><strong>${formatBytes(Gallery.bytes())}</strong><span>Space used</span></div>
            </div>
            <div class="st-note">Gallery photos and camera recordings live in this browser only. Clearing site data removes them, so download anything you want to keep.</div>
            ${stRow("Clear gallery", "Delete every saved photo and recording from this browser.", `<button class="st-danger" data-clear="gallery">Clear</button>`)}
            ${stRow("Reset terminal files", "Restore the shell filesystem to its original state.", `<button class="st-danger" data-clear="fs">Reset</button>`)}
        `
        content.querySelector('[data-clear="gallery"]').addEventListener("click", () => {
            if (!confirm("Delete every gallery item on this device?")) return
            Gallery.clear().then(() => {
                toast("Gallery cleared")
                paint()
            })
        })
        content.querySelector('[data-clear="fs"]').addEventListener("click", () => {
            localStorage.removeItem(FS_KEY)
            FS.load()
            toast("Terminal files reset")
        })
    }
    paint()
}

window.terminalSection = () => {
    settingsNav("terminalSection")
    const content = document.getElementById("settingsContent")
    if (!content) return
    content.innerHTML = `
        <h2>Terminal</h2>
        ${stRow("Clear command history", "Forget the commands stored by the shell.", `<button class="st-danger" data-act="hist">Clear</button>`)}
        <div class="st-note">Open the terminal with the dock icon or type gallery, camera, or open settings inside it. Press Tab to complete commands and file names, Ctrl+L to clear the screen, and the arrow keys to walk history.</div>
    `
    content.querySelector('[data-act="hist"]').addEventListener("click", () => {
        localStorage.removeItem(HIST_KEY)
        termState.hist = []
        toast("History cleared")
    })
}

window.aboutSection = () => {
    settingsNav("aboutSection")
    const content = document.getElementById("settingsContent")
    if (!content) return
    content.innerHTML = `
        <h2>About</h2>
        <div class="st-stat">
            <div><strong>1.1</strong><span>Tilux OS</span></div>
            <div><strong>${W.wins.size}</strong><span>Open windows</span></div>
            <div><strong>${Object.keys(APPS).length + 1}</strong><span>Built in apps</span></div>
        </div>
        <div class="st-note">Gallery, Camera and Terminal run entirely in this browser tab. Nothing is uploaded anywhere, and camera frames never leave the device.</div>
    `
}

const injectSettingsSections = () => {
    const options = document.querySelector("#settingsApp .options")
    if (!options || options.querySelector("#dockSection")) return
    const items = [
        { id: "dockSection", label: "Dock", handler: "dockSection()" },
        { id: "accentSection", label: "Accent", handler: "accentSection()" },
        { id: "storageSection", label: "Storage", handler: "storageSection()" },
        { id: "terminalSection", label: "Terminal", handler: "terminalSection()" },
        { id: "aboutSection", label: "About", handler: "aboutSection()" }
    ]
    items.forEach((item) => {
        const node = document.createElement("p")
        node.className = "settingsSection"
        node.id = item.id
        node.textContent = item.label
        node.setAttribute("onclick", item.handler)
        options.appendChild(node)
    })
}

window.TiluxApps = { open: OS.open, close: OS.close, boot: OS.boot, gallery: Gallery }

let booted = false
const tryBoot = () => {
    if (booted) return
    const desk = document.getElementById("deselect")
    if (!desk || !desk.children.length) return
    if (document.body.classList.contains("tw-booting")) return
    booted = true
    document.body.classList.add("tw-booting")
    window.__tiluxBoot = window.__tiluxBoot || Date.now()
    OS.boot()
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setInterval(tryBoot, 500))
} else {
    setInterval(tryBoot, 500)
}

window.addEventListener("beforeunload", stopCamera)
