import { Panel, Swiper } from '@gacfox/mica-ui';

export default function SwiperExample() {
  return (
    <Swiper autoplay interval={3500} ariaLabel="公告轮播">
      <Panel title="本周更新" border={false}>
        补齐 DataGrid、Tree 和工作台能力。
      </Panel>
      <Panel title="主题提示" border={false}>
        支持经典蓝、石板灰和墨黑三种主题。
      </Panel>
      <Panel title="快捷键" border={false}>
        Tabs、Tree 和菜单均支持键盘操作。
      </Panel>
    </Swiper>
  );
}
