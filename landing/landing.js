/* DoPrint · 产品首页交互 */
import { initI18n, t } from './i18n.js'

(() => {
  const header = document.getElementById('siteHeader')
  const menuBtn = document.getElementById('menuBtn')
  const mobileMenu = document.getElementById('mobileMenu')
  const lightbox = document.getElementById('lightbox')
  const lightboxImage = document.getElementById('lightboxImage')
  const lightboxClose = document.getElementById('lightboxClose')
  const codeFile = document.getElementById('codeFile')
  const toTop = document.getElementById('toTop')
  const hero = document.querySelector('.hero')
  const heroFloats = Array.from(document.querySelectorAll('.hero-float[data-depth]'))
  const stageFrame = document.querySelector('.stage-frame')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  /* ------------------------------------------------------------ 顶栏状态 */
  const onScrollHeader = () => {
    if (!header) return
    header.classList.toggle('scrolled', window.scrollY > 8)
  }
  onScrollHeader()
  window.addEventListener('scroll', onScrollHeader, { passive: true })

  /* ------------------------------------------------------------ 移动菜单 */
  const closeMenu = () => {
    if (!menuBtn || !mobileMenu) return
    menuBtn.setAttribute('aria-expanded', 'false')
    menuBtn.setAttribute('aria-label', t('a11y.openMenu'))
    mobileMenu.hidden = true
    header.classList.remove('menu-open')
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') !== 'true'
      menuBtn.setAttribute('aria-expanded', String(open))
      menuBtn.setAttribute('aria-label', t(open ? 'a11y.closeMenu' : 'a11y.openMenu'))
      mobileMenu.hidden = !open
      header.classList.toggle('menu-open', open)
    })

    mobileMenu.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu()
    })

    document.addEventListener('click', (event) => {
      if (mobileMenu.hidden) return
      if (!header.contains(event.target)) closeMenu()
    })
  }

  /* ------------------------------------------------------------ 滚动显现 */
  const revealItems = Array.from(document.querySelectorAll('.reveal'))

  if ('IntersectionObserver' in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('in')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    )
    revealItems.forEach((item) => observer.observe(item))
  } else {
    revealItems.forEach((item) => item.classList.add('in'))
  }

  /* ------------------------------------------------------------ 首屏视差 */
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches

  if (hero && heroFloats.length && canHover && !reduceMotion.matches) {
    let frame = 0
    let targetX = 0
    let targetY = 0
    let active = window.innerWidth >= 1100

    const apply = () => {
      frame = 0
      heroFloats.forEach((el) => {
        const depth = Number(el.dataset.depth) || 20
        el.style.transform = `translate3d(${(targetX * depth).toFixed(2)}px, ${(
          targetY * depth
        ).toFixed(2)}px, 0)`
      })
    }

    hero.addEventListener('mousemove', (event) => {
      if (!active) return
      const rect = hero.getBoundingClientRect()
      targetX = (event.clientX - rect.left) / rect.width - 0.5
      targetY = (event.clientY - rect.top) / rect.height - 0.5
      if (!frame) frame = window.requestAnimationFrame(apply)
    })

    hero.addEventListener('mouseleave', () => {
      targetX = 0
      targetY = 0
      if (!frame) frame = window.requestAnimationFrame(apply)
    })

    window.addEventListener(
      'resize',
      () => {
        active = window.innerWidth >= 1100
        if (!active) {
          targetX = 0
          targetY = 0
          if (!frame) frame = window.requestAnimationFrame(apply)
        }
      },
      { passive: true }
    )
  }

  /* --------------------------------------------------- 设计器大图滚动缩放 */
  if (stageFrame && !reduceMotion.matches) {
    let ticking = false

    const updateStage = () => {
      ticking = false
      const rect = stageFrame.getBoundingClientRect()
      const vh = window.innerHeight || document.documentElement.clientHeight
      const start = vh * 0.95
      const end = vh * 0.3
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)))
      const scale = 0.945 + progress * 0.055
      const shift = (1 - progress) * 26
      stageFrame.style.setProperty('--stage-scale', scale.toFixed(4))
      stageFrame.style.setProperty('--stage-shift', `${shift.toFixed(1)}px`)
    }

    const requestUpdate = () => {
      if (ticking) return
      ticking = true
      window.requestAnimationFrame(updateStage)
    }

    updateStage()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate, { passive: true })
  }

  /* ------------------------------------------------------------ 代码标签 */
  const codeTabs = Array.from(document.querySelectorAll('[data-code-tab]'))
  const codePanels = Array.from(document.querySelectorAll('[data-code-panel]'))
  const codeFileNames = { vue3: 'App.vue', vue2: 'main.js' }

  codeTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      const name = tab.dataset.codeTab
      codeTabs.forEach((item) => {
        const active = item === tab
        item.classList.toggle('is-active', active)
        item.setAttribute('aria-selected', String(active))
        item.tabIndex = active ? 0 : -1
      })
      codePanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.codePanel === name)
      })
      if (codeFile && codeFileNames[name]) codeFile.textContent = codeFileNames[name]
    })

    tab.addEventListener('keydown', (event) => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
      if (!keys.includes(event.key)) return
      event.preventDefault()
      let next = index
      if (event.key === 'ArrowLeft') next = (index - 1 + codeTabs.length) % codeTabs.length
      if (event.key === 'ArrowRight') next = (index + 1) % codeTabs.length
      if (event.key === 'Home') next = 0
      if (event.key === 'End') next = codeTabs.length - 1
      codeTabs[next].focus()
      codeTabs[next].click()
    })
  })

  /* ------------------------------------------------------------ 复制命令 */
  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return
    }
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    document.execCommand('copy')
    document.body.removeChild(area)
  }

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const label = button.querySelector('span')
      const text = button.dataset.copy || ''
      try {
        await copyText(text)
        button.classList.add('copied')
        if (label) label.textContent = t('common.copied')
        window.setTimeout(() => {
          button.classList.remove('copied')
          if (label) label.textContent = t('common.copy')
        }, 1600)
      } catch (error) {
        if (label) label.textContent = t('common.copyManual')
      }
    })
  })

  /* ------------------------------------------------------------ 复制代码 */
  const codeCopyBtn = document.querySelector('[data-code-copy]')

  if (codeCopyBtn) {
    codeCopyBtn.addEventListener('click', async () => {
      const panel = document.querySelector('.code-panel.is-active')
      if (!panel) return
      const label = codeCopyBtn.querySelector('span')
      const lines = Array.from(panel.querySelectorAll('.code-line'))
      const text = (
        lines.length ? lines.map((line) => line.textContent).join('\n') : panel.textContent || ''
      ).trim()
      try {
        await copyText(text)
        codeCopyBtn.classList.add('copied')
        codeCopyBtn.setAttribute('aria-label', t('common.copied'))
        if (label) label.textContent = t('common.copied')
        window.setTimeout(() => {
          codeCopyBtn.classList.remove('copied')
          codeCopyBtn.setAttribute('aria-label', t('common.copyCode'))
          if (label) label.textContent = t('common.copy')
        }, 1600)
      } catch (error) {
        codeCopyBtn.setAttribute('aria-label', t('common.copyManual'))
        if (label) label.textContent = t('common.copyManual')
      }
    })
  }

  /* ------------------------------------------------------------- 大图预览 */
  let zoomTrigger = null

  const openLightbox = (image, trigger) => {
    if (!lightbox || !lightboxImage || !image) return
    zoomTrigger = trigger || null
    lightboxImage.src = image.currentSrc || image.src
    lightboxImage.alt = image.alt || t('a11y.viewImage')
    lightbox.hidden = false
    document.body.classList.add('lightbox-open')
    lightboxClose?.focus()
  }

  const closeLightbox = () => {
    if (!lightbox || !lightboxImage) return
    lightbox.hidden = true
    lightboxImage.removeAttribute('src')
    document.body.classList.remove('lightbox-open')
    if (zoomTrigger) zoomTrigger.focus()
    zoomTrigger = null
  }

  document.querySelectorAll('[data-zoom]').forEach((figure) => {
    figure.setAttribute('role', 'button')
    figure.setAttribute('tabindex', '0')
    figure.setAttribute('aria-label', t('a11y.viewImage'))

    const open = () => openLightbox(figure.querySelector('img'), figure)

    figure.addEventListener('click', open)
    figure.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      open()
    })
  })

  lightboxClose?.addEventListener('click', closeLightbox)

  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox()
  })

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return
    if (lightbox && !lightbox.hidden) closeLightbox()
    closeMenu()
  })

  /* ------------------------------------------------------------ 回到顶部 */
  if (toTop) {
    const onScrollTop = () => {
      toTop.classList.toggle('show', window.scrollY > 700)
    }
    onScrollTop()
    window.addEventListener('scroll', onScrollTop, { passive: true })

    toTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
      })
    })
  }

  /* ------------------------------------------------------------ 中英文切换 */
  const refreshLanguageUi = () => {
    if (menuBtn) {
      const open = menuBtn.getAttribute('aria-expanded') === 'true'
      menuBtn.setAttribute('aria-label', t(open ? 'a11y.closeMenu' : 'a11y.openMenu'))
    }

    document.querySelectorAll('[data-zoom]').forEach((figure) => {
      figure.setAttribute('aria-label', t('a11y.viewImage'))
    })

    document.querySelectorAll('[data-copy], [data-code-copy]').forEach((button) => {
      const label = button.querySelector('span')
      if (!label) return
      label.textContent = button.classList.contains('copied')
        ? t('common.copied')
        : t('common.copy')
    })

    if (codeCopyBtn) {
      codeCopyBtn.setAttribute(
        'aria-label',
        t(codeCopyBtn.classList.contains('copied') ? 'common.copied' : 'common.copyCode')
      )
    }

    if (lightbox && !lightbox.hidden && lightboxImage) {
      const source = zoomTrigger?.querySelector('img')
      lightboxImage.alt = source?.alt || t('a11y.viewImage')
    }
  }

  document.addEventListener('doprint:langchange', refreshLanguageUi)
  initI18n()
  refreshLanguageUi()
})()
