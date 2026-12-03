// 用自定义品牌首页覆盖 Rspress 默认 HomeLayout。
// 具名导出优先于 wildcard re-export，Rspress 内部引用会用到这里的 HomeLayout。
import './index.css';
import HomePage from '../components/HomePage';

export function HomeLayout() {
  return <HomePage />;
}

export * from '@rspress/core/theme-original';
