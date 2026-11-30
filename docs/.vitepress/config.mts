import { defineConfig } from 'vitepress'

const base = process.env.CF_PAGES === '1' ? '/' : '/cn-ai-guide/'

const basicsSidebar = [
  {
    "text": "AI 基础",
    "items": [
      {
        "text": "基础知识地图",
        "link": "/basics/"
      },
      {
        "text": "AI技术体系全景",
        "link": "/basics/concepts"
      },
      {
        "text": "全球AI大模型全景",
        "link": "/topics/global-models"
      },
      {
        "text": "AI数据安全与隐私",
        "link": "/topics/ai-data-privacy"
      },
      {
        "text": "AI输出质量控制",
        "link": "/topics/chart-quality"
      }
    ]
  },
  {
    "text": "按需练习与证据",
    "collapsed": true,
    "items": [
      {
        "text": "零基础7天练习",
        "link": "/start/"
      },
      {
        "text": "四段式提示词",
        "link": "/basics/prompt-template"
      },
      {
        "text": "账号安全",
        "link": "/basics/account-safety"
      },
      {
        "text": "国产模型历史实测",
        "link": "/models/overview"
      },
      {
        "text": "周报同题原始记录",
        "link": "/compare/weekly-report"
      }
    ]
  }
]

const knowledgeSidebar = [
  {
    "text": "知识探索",
    "items": [
      {
        "text": "知识探索总览",
        "link": "/topics/"
      },
      {
        "text": "AI技术体系全景",
        "link": "/basics/concepts"
      },
      {
        "text": "全球AI大模型全景",
        "link": "/topics/global-models"
      },
      {
        "text": "AI数据安全与隐私",
        "link": "/topics/ai-data-privacy"
      },
      {
        "text": "AI输出质量控制",
        "link": "/topics/chart-quality"
      }
    ]
  },
  {
    "text": "个人AI生产力系统",
    "items": [
      {
        "text": "AI知识库与记忆体系",
        "link": "/tools/obsidian-agent-knowledge"
      },
      {
        "text": "个人AI自动化与多Agent",
        "link": "/topics/multi-agent-workflow"
      },
      {
        "text": "AI订阅与API成本",
        "link": "/topics/ai-cost"
      },
      {
        "text": "本地模型部署",
        "link": "/topics/local-llm"
      },
      {
        "text": "Vibe Coding与AI开发",
        "link": "/topics/vibe-coding"
      }
    ]
  },
  {
    "text": "业务决策",
    "collapsed": true,
    "items": [
      {
        "text": "AI市场研究与产品选品",
        "link": "/topics/overseas-product-selection"
      },
      {
        "text": "智能硬件产品开发与产业链",
        "link": "/topics/hardware-development"
      },
      {
        "text": "AI外贸获客全景",
        "link": "/topics/overseas-lead-workflow"
      },
      {
        "text": "海关数据选型",
        "link": "/tools/trade-data"
      },
      {
        "text": "AI办公生产力",
        "link": "/scenarios/"
      }
    ]
  },
  {
    "text": "延伸研究（待深化）",
    "collapsed": true,
    "items": [
      {
        "text": "全屋智能生态",
        "link": "/topics/smart-home-ecosystem"
      },
      {
        "text": "智能摄像头",
        "link": "/topics/smart-camera"
      },
      {
        "text": "端侧AI",
        "link": "/topics/edge-ai"
      },
      {
        "text": "内容发布治理",
        "link": "/topics/content-publishing"
      }
    ]
  },
  {
    "text": "AI资讯",
    "collapsed": true,
    "items": [
      {
        "text": "资讯总览",
        "link": "/news/"
      },
      {
        "text": "往期资讯",
        "link": "/news/#archive"
      }
    ]
  }
]

const practiceSidebar = [
  {
    "text": "工具与实践",
    "items": [
      {
        "text": "工具与实践总览",
        "link": "/tools/"
      },
      {
        "text": "AI市场研究与产品选品",
        "link": "/topics/overseas-product-selection"
      },
      {
        "text": "智能硬件产品开发与产业链",
        "link": "/topics/hardware-development"
      },
      {
        "text": "AI外贸获客全景",
        "link": "/topics/overseas-lead-workflow"
      },
      {
        "text": "海关数据工具选型",
        "link": "/tools/trade-data"
      },
      {
        "text": "AI办公生产力",
        "link": "/scenarios/"
      }
    ]
  },
  {
    "text": "配套资料",
    "collapsed": true,
    "items": [
      {
        "text": "AI知识库与记忆体系",
        "link": "/tools/obsidian-agent-knowledge"
      },
      {
        "text": "实测方法",
        "link": "/tools/method"
      },
      {
        "text": "展会洞察测试计划",
        "link": "/tools/exhibition"
      },
      {
        "text": "写邮件",
        "link": "/scenarios/writing"
      },
      {
        "text": "做PPT",
        "link": "/scenarios/slides"
      },
      {
        "text": "写周报",
        "link": "/scenarios/weekly-report"
      },
      {
        "text": "Excel练习",
        "link": "/scenarios/excel"
      },
      {
        "text": "提示词与模板",
        "link": "/prompts/"
      }
    ]
  }
]
export default defineConfig({
  lang: 'zh-CN',
  title: '桔子哥的AI探索',
  description: '从全局探索 AI，让决策更高效。拒绝碎片化阅读，用全景图表、横向对比和实战案例系统探索 AI 知识、工具与实践。',
  base,
  appearance: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}brand/orange-explorer.svg` }],
    ['meta', { name: 'color-scheme', content: 'light' }],
    ['link', { rel: 'preload', as: 'font', type: 'font/woff2', href: `${base}fonts/noto-serif-sc.woff2`, crossorigin: 'anonymous' }]
  ],
  lastUpdated: true,
  // Stable page-specific garden themes, also available during SSR and SPA navigation.
  transformPageData(pageData) {
    const section = pageData.relativePath.split('/')[0]
    if (!section || section.endsWith('.md')) return
    const theme = ['basics', 'start', 'models', 'compare', 'guides'].includes(section) ? 'seedling'
      : ['topics', 'news'].includes(section) ? 'canopy'
      : ['tools', 'scenarios', 'prompts'].includes(section) ? 'harvest'
      : section === 'about' ? 'orange'
      : section === 'feedback' ? 'message' : 'canopy'
    pageData.frontmatter.pageClass = [pageData.frontmatter.pageClass, 'garden-section-' + theme].filter(Boolean).join(' ')
  },
  themeConfig: {
    nav: [
      { text: 'AI 基础', link: '/basics/', activeMatch: '^/(basics|start|models|compare|guides)/' },
      { text: '知识探索', link: '/topics/', activeMatch: '^/(topics|news)/' },
      { text: '工具与实践', link: '/tools/', activeMatch: '^/(tools|scenarios|prompts)/' },
      { text: '留言板', link: '/feedback/', activeMatch: '^/feedback/' },
      { text: '关于网站', link: '/about/', activeMatch: '^/about/' }
    ],
    sidebar: {
      '/topics/': knowledgeSidebar,
      '/news/': knowledgeSidebar,
      '/basics/': basicsSidebar,
      '/models/': basicsSidebar,
      '/start/': basicsSidebar,
      '/compare/': basicsSidebar,
      '/guides/': basicsSidebar,
      '/tools/': practiceSidebar,
      '/scenarios/': practiceSidebar,
      '/prompts/': practiceSidebar
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索', buttonAriaLabel: '搜索全站' },
          modal: {
            noResultsText: '未找到相关内容',
            resetButtonTitle: '清除搜索',
            footer: {
              selectText: '打开',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },
    outline: { label: '本页目录', level: [2, 3] },
    docFooter: { prev: '上一篇', next: '下一篇' }
  }
})
