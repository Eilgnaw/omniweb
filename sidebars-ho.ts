import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  hoSidebar: [
    'intro',
    {
      type: 'category',
      label: '开始使用',
      collapsed: false,
      link: {type: 'generated-index', slug: '/category/ho-getting-started'},
      items: [
        'getting-started/first-widget',
        'getting-started/quickstart',
        'getting-started/concepts',
        'getting-started/placeholder',
        'getting-started/color-editor',
      ],
    },
    {
      type: 'category',
      label: '平台功能',
      collapsed: false,
      link: {type: 'generated-index', slug: '/category/ho-platform-features'},
      items: [
        'getting-started/lock-screen',
        'getting-started/share-protection',
        'getting-started/mcp',
      ],
    },
    {
      type: 'category',
      label: '组件',
      collapsed: false,
      link: {type: 'generated-index', slug: '/category/ho-components'},
      items: [
        {
          type: 'category',
          label: '基础组件',
          link: {type: 'generated-index', slug: '/category/ho-components-basic'},
          items: [
            'components/text',
            'components/text-clock',
            'components/text-timer',
            'components/image',
            'components/icon',
            'components/qrcode',
            'components/button',
          ],
        },
        {
          type: 'category',
          label: '布局与列表',
          link: {type: 'generated-index', slug: '/category/ho-components-layout'},
          items: [
            'components/stack',
            'components/grid',
            'components/list',
            'components/blank',
          ],
        },
        {
          type: 'category',
          label: '图表与绘制',
          link: {type: 'generated-index', slug: '/category/ho-components-drawing'},
          items: [
            'components/gauge',
            'components/canvas',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'JavaScript API',
      collapsed: false,
      link: {type: 'generated-index', slug: '/category/ho-api'},
      items: [
        {
          type: 'category',
          label: '数据与状态',
          link: {type: 'generated-index', slug: '/category/ho-api-data-state'},
          items: [
            'api/network',
            'api/config',
            'api/control',
            'api/console',
          ],
        },
        {
          type: 'category',
          label: '文件与系统数据',
          link: {type: 'generated-index', slug: '/category/ho-api-system-data'},
          items: [
            'api/fileManager',
            'api/device',
            'api/location',
            'api/lunar',
            'api/calendar',
          ],
        },
        {
          type: 'category',
          label: '外部调用',
          link: {type: 'generated-index', slug: '/category/ho-api-external'},
          items: [
            'api/shortcut',
            'api/url-scheme',
          ],
        },
      ],
    },
  ],
};

export default sidebars;
