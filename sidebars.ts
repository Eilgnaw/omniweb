import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  tutorialSidebar: [
    'intro',
    {
      type: 'category',
      label: '开始使用',
      collapsed: false,
      link: {type: 'generated-index', slug: '/category/getting-started'},
      items: [
        'getting-started/first-widget',
        'getting-started/quickstart',
        'getting-started/concepts',
        'getting-started/placeholder',
        'getting-started/protected-sharing',
      ],
    },
    {
      type: 'category',
      label: '组件',
      collapsed: false,
      link: {type: 'generated-index', slug: '/category/components'},
      items: [
        {
          type: 'category',
          label: '基础组件',
          link: {type: 'generated-index', slug: '/category/components-basic'},
          items: [
            'components/text',
            'components/image',
            'components/icon',
            'components/date',
            'components/shape',
            'components/button',
          ],
        },
        {
          type: 'category',
          label: '布局与列表',
          link: {type: 'generated-index', slug: '/category/components-layout'},
          items: [
            'components/stack',
            'components/spacer',
            'components/divider',
            'components/grid',
            'components/loop',
          ],
        },
        {
          type: 'category',
          label: '图表与效果',
          link: {type: 'generated-index', slug: '/category/components-visuals'},
          items: [
            'components/gauge',
            'components/canvas',
            'components/visual-effects',
          ],
        },
        // 'components/markup', // Temporarily disabled for the iOS store release.
      ],
    },
    {
      type: 'category',
      label: 'JavaScript API',
      collapsed: false,
      link: {type: 'generated-index', slug: '/category/api'},
      items: [
        {
          type: 'category',
          label: '数据与状态',
          link: {type: 'generated-index', slug: '/category/api-data-state'},
          items: [
            'api/network',
            'api/config',
            'api/control',
            'api/widget',
            'api/console',
          ],
        },
        {
          type: 'category',
          label: '系统数据',
          link: {type: 'generated-index', slug: '/category/api-system-data'},
          items: [
            'api/device',
            'api/location',
            'api/weather',
            'api/calendar',
            'api/health',
            'api/music',
          ],
        },
        {
          type: 'category',
          label: '工具与界面',
          link: {type: 'generated-index', slug: '/category/api-utilities'},
          items: [
            'api/fileManager',
            'api/date',
            'api/html',
            'api/ui',
          ],
        },
      ],
    },
    'changelog',
  ],
};

export default sidebars;
