/* DoPrint · 首页中英文文案与切换 */

const LANG_STORAGE_KEY = 'doprint.lang.v1'

const messages = {
  zh: {
    'meta.title': 'DoPrint · 打印模板设计，精准到毫米',
    'meta.description':
      'DoPrint 是一款面向打印场景的可视化模板设计器：真实毫米画布、专业表格、套打对位、模板中心与 SVG / PDF 输出，同时提供 Vue 3 / Vue 2.7 / React 组件库，开源 Apache-2.0。',
    'meta.keywords':
      '打印模板设计器,标签设计器,套打,出库单,送货单,面单,Vue 组件库,React 组件库,PDF 打印,SVG 打印,DoPrint',
    'meta.siteName': 'DoPrint 设计器',
    'meta.ogDescription':
      '毫米级画布、专业表格、套打对位、模板中心与 SVG / PDF 输出。开源、本地优先，Vue 3 / Vue 2.7 / React 开箱即用。',
    'meta.twitterDescription':
      '毫米级画布、专业表格、套打对位、模板中心与 SVG / PDF 输出。开源、本地优先。',

    'a11y.skip': '跳到主要内容',
    'a11y.home': 'DoPrint 首页',
    'a11y.primaryNav': '主导航',
    'a11y.mobileNav': '移动端导航',
    'a11y.footerNav': '页脚导航',
    'a11y.openMenu': '打开菜单',
    'a11y.closeMenu': '关闭菜单',
    'a11y.viewImage': '查看大图',
    'a11y.closeImage': '关闭大图',
    'a11y.backToTop': '回到顶部',
    'a11y.frameworkTabs': '框架版本',
    'a11y.langMenu': '选择语言',
    'a11y.themeMenu': '切换主题',
    'a11y.github': 'GitHub 仓库',

    'lang.current': '中文',
    'lang.zh': '简体中文',
    'lang.en': 'English',

    'theme.light': '浅色',
    'theme.dark': '深色',
    'theme.system': '跟随系统',

    'common.copy': '复制',
    'common.copied': '已复制',
    'common.copyManual': '请手动复制',
    'common.copyCode': '复制代码',

    'nav.home': '首页',
    'nav.features': '功能特性',
    'nav.templates': '模板中心',
    'nav.integration': '组件集成',
    'nav.opensource': '开源',
    'nav.try': '在线体验',
    'nav.githubRepo': 'GitHub 仓库',

    'hero.badge': '开源打印模板设计器 · v1.1.3',
    'hero.srTitle': 'DoPrint 打印模板设计器，打印模板设计，精准到毫米',
    'hero.sub': '毫米级画布、专业表格、套打对位与数据绑定，从设计到打印，一次到位。',
    'hero.ctaPrimary': '免费开始设计',
    'hero.ctaSecondary': '查看功能',
    'hero.note': '无需注册 <i>·</i> 本地优先',
    'hero.imageAlt': 'DoPrint 设计器界面：A5 出库单设计与右侧页面属性面板',

    'features.kicker': '核心能力',
    'features.title': '从画布到纸面，<br />把每个细节落到实处',
    'features.aside': '为打印而生的设计器，每一个尺寸都有依据。',
    'features.try': '在线试用',
    'features.templates.title': '模板中心',
    'features.templates.desc': '官方模板持续上新，一键克隆到本地。',
    'features.templates.alt': 'DoPrint 模板中心展示多套官方打印模板',
    'features.tables.title': '专业表格',
    'features.tables.desc': '合并拆分、逐边边框，明细表一次拖好。',
    'features.tables.alt': '在 DoPrint 中编辑送货单表格，支持合并单元格与逐边边框',
    'features.data.title': '数据绑定',
    'features.data.desc': '字段与条码直连数据源，明细自动重复。',
    'features.data.alt': 'DoPrint 连接 MySQL 数据源，将表结构与示例值导入模板',
    'features.vector.title': '矢量输出',
    'features.vector.desc': '真实毫米生成 SVG / PDF，放大依然锐利。',
    'features.vector.alt': 'DoPrint 矢量预览物流面单，支持下载 SVG',

    'dark.kicker': '设计到打印',
    'dark.title': '从布局到细节，<br />自在掌控设计节奏',
    'dark.note': '像搭积木一样组合元素，随时撤销。',
    'dark.canvas.title': '毫米级画布',
    'dark.canvas.desc':
      '真实毫米坐标与纸张预设，屏幕上的 148 × 210 mm，就是纸上的 148 × 210 mm。',
    'dark.canvas.caption': '最小步进 · 所见即所印',
    'dark.tables.title': '专业表格',
    'dark.tables.desc': '合并拆分、逐边边框，复杂明细表也只是一次拖动的事。',
    'dark.align.title': '套打对位',
    'dark.align.desc': '扫描件铺底，底图不参与打印。',
    'dark.bind.title': '数据绑定',
    'dark.bind.desc': '主从明细按行数自动重复。',
    'dark.bind.chip1': '{{客户名称}}',
    'dark.bind.chip2': '{{订单编号}}',
    'dark.bind.chip3': '{{items[]}}',
    'dark.vector.title': '矢量输出',
    'dark.vector.desc': '按实际毫米生成，放大依然锐利。',

    'templates.kicker': '模板中心',
    'templates.title': '成品模板，<br />改改就能用',
    'templates.lead': '官方模板持续上新，也可以把自己的设计存成模板，随时复用。',
    'templates.cta': '打开模板中心',
    'templates.alt': 'DoPrint 模板中心页面，展示多套成品打印模板',

    'integration.kicker': '组件集成',
    'integration.title': '几行代码，<br />放进你的系统',
    'integration.lead': 'Vue 3 / 2.7 / React，ESM + CJS。',
    'integration.docs': '查看集成文档',

    'oss.kicker': '开源 · 本地优先',
    'oss.title': '开源，<br />数据留在你自己手里',
    'oss.aside': 'Apache-2.0 许可，模板与数据都在本地。',
    'oss.apache.desc': '可用于商业项目，也欢迎一起共建。',
    'oss.apache.link': '查看源码',
    'oss.local.title': '本地优先',
    'oss.local.desc': '模板与数据只存在你的浏览器里。',
    'oss.local.link': '本地试用',
    'oss.selfhost.title': '私有化部署',
    'oss.selfhost.desc': '静态托管到任意服务器。',
    'oss.selfhost.link': '部署文档',

    'cta.title': 'DoPrint，让打印设计<br />精准到毫米',
    'cta.sub': '打开浏览器就能用，不需要注册。',
    'cta.web': '网页端',

    'footer.tagline': '开源打印模板设计器，让打印设计精准到毫米。',
    'footer.product': '产品',
    'footer.resources': '资源',
    'footer.try': '在线体验',
    'footer.templates': '模板中心',
    'footer.integration': '组件集成',
    'footer.docs': '使用文档',
    'footer.issues': '问题反馈',
    'footer.source': '开源仓库',
    'footer.copyright': '© 2026 DoPrint',
    'footer.license': '基于 Apache-2.0 开源协议',
  },

  en: {
    'meta.title': 'DoPrint · Print design, precise to the millimetre',
    'meta.description':
      'DoPrint is a visual template designer for print: a true millimetre canvas, professional tables, pre-printed form alignment, a template library, and SVG / PDF output. Vue 3 / Vue 2.7 / React components, open source under Apache-2.0.',
    'meta.keywords':
      'print template designer,label designer,form alignment,invoice,delivery note,shipping label,Vue component,React component,PDF print,SVG print,DoPrint',
    'meta.siteName': 'DoPrint Designer',
    'meta.ogDescription':
      'Millimetre canvas, professional tables, form alignment, template library and SVG / PDF output. Open source, local-first, ready for Vue 3 / Vue 2.7 / React.',
    'meta.twitterDescription':
      'Millimetre canvas, professional tables, form alignment, template library and SVG / PDF output. Open source, local-first.',

    'a11y.skip': 'Skip to main content',
    'a11y.home': 'DoPrint home',
    'a11y.primaryNav': 'Primary navigation',
    'a11y.mobileNav': 'Mobile navigation',
    'a11y.footerNav': 'Footer navigation',
    'a11y.openMenu': 'Open menu',
    'a11y.closeMenu': 'Close menu',
    'a11y.viewImage': 'View larger image',
    'a11y.closeImage': 'Close image',
    'a11y.backToTop': 'Back to top',
    'a11y.frameworkTabs': 'Framework version',
    'a11y.langMenu': 'Select language',
    'a11y.themeMenu': 'Switch theme',
    'a11y.github': 'GitHub repository',

    'lang.current': 'English',
    'lang.zh': '简体中文',
    'lang.en': 'English',

    'theme.light': 'Light',
    'theme.dark': 'Dark',
    'theme.system': 'System',

    'common.copy': 'Copy',
    'common.copied': 'Copied',
    'common.copyManual': 'Copy manually',
    'common.copyCode': 'Copy code',

    'nav.home': 'Home',
    'nav.features': 'Features',
    'nav.templates': 'Templates',
    'nav.integration': 'Integration',
    'nav.opensource': 'Open source',
    'nav.try': 'Try online',
    'nav.githubRepo': 'GitHub repository',

    'hero.badge': 'Open-source template designer · v1.1.3',
    'hero.srTitle':
      'DoPrint print template designer — print template design, precise to the millimetre.',
    'hero.sub':
      'Millimetre canvas, professional tables, form alignment and data binding — from design to print, all in one place.',
    'hero.ctaPrimary': 'Start designing free',
    'hero.ctaSecondary': 'Explore features',
    'hero.note': 'No signup <i>·</i> Local-first',
    'hero.imageAlt':
      'DoPrint designer: an A5 delivery note on the canvas with the page properties panel',

    'features.kicker': 'Core capabilities',
    'features.title': 'From canvas to paper,<br />every detail in place',
    'features.aside': 'A designer built for print, where every dimension has a reason.',
    'features.try': 'Try it online',
    'features.templates.title': 'Template library',
    'features.templates.desc': 'Fresh official templates keep arriving, cloned locally in one click.',
    'features.templates.alt': 'DoPrint template library with a set of official print templates',
    'features.tables.title': 'Professional tables',
    'features.tables.desc': 'Merge, split and set borders per edge — detail tables in one drag.',
    'features.tables.alt':
      'Editing a delivery note table in DoPrint with merged cells and per-edge borders',
    'features.data.title': 'Data binding',
    'features.data.desc': 'Fields and barcodes connect to your data; detail rows repeat automatically.',
    'features.data.alt':
      'Connecting a MySQL data source in DoPrint and importing its schema and sample values',
    'features.vector.title': 'Vector output',
    'features.vector.desc': 'True-millimetre SVG / PDF, sharp at any zoom.',
    'features.vector.alt': 'Vector preview of a shipping label in DoPrint with SVG download',

    'dark.kicker': 'Design to print',
    'dark.title': 'From layout to detail,<br />at your own pace',
    'dark.note': 'Compose elements like building blocks. Undo anytime.',
    'dark.canvas.title': 'Millimetre canvas',
    'dark.canvas.desc':
      'Real millimetre coordinates and paper presets. 148 × 210 mm on screen is 148 × 210 mm on paper.',
    'dark.canvas.caption': 'Smallest step · What you see is what prints',
    'dark.tables.title': 'Professional tables',
    'dark.tables.desc':
      'Merge, split and set borders per edge — even complex detail tables take one drag.',
    'dark.align.title': 'Form alignment',
    'dark.align.desc': 'Underlay a scanned form; the background never prints.',
    'dark.bind.title': 'Data binding',
    'dark.bind.desc': 'Master-detail rows repeat automatically.',
    'dark.bind.chip1': '{{customer.name}}',
    'dark.bind.chip2': '{{order.no}}',
    'dark.bind.chip3': '{{items[]}}',
    'dark.vector.title': 'Vector output',
    'dark.vector.desc': 'Generated at true millimetre size, sharp at any zoom.',

    'templates.kicker': 'Template library',
    'templates.title': 'Ready-made,<br />ready to adapt',
    'templates.lead':
      'New official templates keep arriving — or save your own designs as templates and reuse them anytime.',
    'templates.cta': 'Open template library',
    'templates.alt': 'DoPrint template library with a set of ready-made print templates',

    'integration.kicker': 'Component integration',
    'integration.title': 'A few lines,<br />in your system',
    'integration.lead': 'Vue 3 / 2.7 / React, ESM + CJS.',
    'integration.docs': 'View integration docs',

    'oss.kicker': 'Open source · Local-first',
    'oss.title': 'Open source.<br />Your data stays yours.',
    'oss.aside': 'Apache-2.0 licensed. Templates and data stay local.',
    'oss.apache.desc': 'Use it in commercial projects — contributions welcome.',
    'oss.apache.link': 'View source',
    'oss.local.title': 'Local-first',
    'oss.local.desc': 'Templates and data live only in your browser.',
    'oss.local.link': 'Try locally',
    'oss.selfhost.title': 'Self-hosted',
    'oss.selfhost.desc': 'Host the static build on any server.',
    'oss.selfhost.link': 'Deployment docs',

    'cta.title': 'DoPrint — print design<br />precise to the millimetre',
    'cta.sub': 'Open it in your browser. No signup needed.',
    'cta.web': 'Web app',

    'footer.tagline': 'Open-source print template designer — precise to the millimetre.',
    'footer.product': 'Product',
    'footer.resources': 'Resources',
    'footer.try': 'Try online',
    'footer.templates': 'Templates',
    'footer.integration': 'Integration',
    'footer.docs': 'Docs',
    'footer.issues': 'Issues',
    'footer.source': 'GitHub',
    'footer.copyright': '© 2026 DoPrint',
    'footer.license': 'Licensed under Apache-2.0',
  },
}

let current = 'zh'

const readStoredLang = () => {
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY)
    return stored === 'zh' || stored === 'en' ? stored : ''
  } catch (error) {
    return ''
  }
}

const saveLang = (lang) => {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch (error) {
    /* localStorage 不可用时仅当前会话生效 */
  }
}

export const getLang = () => current

export const t = (key) => {
  const value = messages[current]?.[key]
  return value == null ? messages.zh[key] ?? key : value
}

const applyTranslations = () => {
  document.documentElement.lang = current === 'zh' ? 'zh-CN' : 'en'

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = t(el.getAttribute('data-i18n'))
    if (value != null) el.textContent = value
  })

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const value = t(el.getAttribute('data-i18n-html'))
    if (value != null) el.innerHTML = value
  })

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    const spec = el.getAttribute('data-i18n-attr')
    if (!spec) return
    spec.split(',').forEach((pair) => {
      const [attr, key] = pair.split(':')
      if (!attr || !key) return
      const value = t(key.trim())
      if (value != null) el.setAttribute(attr.trim(), value)
    })
  })

  const langBtn = document.getElementById('langBtn')
  const langLabel = document.getElementById('langLabel')

  if (langBtn) {
    langBtn.setAttribute('aria-label', t('a11y.langMenu'))
  }

  if (langLabel) {
    langLabel.textContent = t('lang.current')
    langLabel.lang = current === 'zh' ? 'zh-CN' : 'en'
  }

  document.querySelectorAll('[data-lang-choice]').forEach((item) => {
    item.setAttribute('aria-checked', String(item.dataset.langChoice === current))
  })
}

export const setLang = (lang, { persist = true } = {}) => {
  current = messages[lang] ? lang : 'zh'
  applyTranslations()
  if (persist) saveLang(current)
  document.dispatchEvent(new CustomEvent('doprint:langchange', { detail: { lang: current } }))
}

export const initI18n = () => {
  setLang(readStoredLang() || 'zh', { persist: false })
}
