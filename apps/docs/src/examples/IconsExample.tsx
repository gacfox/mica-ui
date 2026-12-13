import {
  BookIcon,
  Button,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  DownloadIcon,
  EditIcon,
  ErrorIcon,
  EyeIcon,
  FileIcon,
  FolderIcon,
  HomeIcon,
  InfoIcon,
  LoadingIcon,
  MicaProvider,
  MinusIcon,
  MoreIcon,
  PlusIcon,
  RefreshIcon,
  SaveIcon,
  SearchBox,
  SearchIcon,
  SettingsIcon,
  StarIcon,
  SuccessIcon,
  TrashIcon,
  UploadIcon,
  UserIcon,
  WarningIcon,
} from '@gacfox/mica-ui';
import { CalendarDays, LoaderCircle, Search, Trash2, X } from 'lucide-react';

const icons = [
  ['Search', SearchIcon],
  ['Close', CloseIcon],
  ['Plus', PlusIcon],
  ['Minus', MinusIcon],
  ['Check', CheckIcon],
  ['Calendar', CalendarIcon],
  ['Clock', ClockIcon],
  ['Book', BookIcon],
  ['File', FileIcon],
  ['Folder', FolderIcon],
  ['Star', StarIcon],
  ['Refresh', RefreshIcon],
  ['Loading', LoadingIcon],
  ['More', MoreIcon],
  ['Edit', EditIcon],
  ['Trash', TrashIcon],
  ['Save', SaveIcon],
  ['Upload', UploadIcon],
  ['Download', DownloadIcon],
  ['Settings', SettingsIcon],
  ['Eye', EyeIcon],
  ['Info', InfoIcon],
  ['Success', SuccessIcon],
  ['Warning', WarningIcon],
  ['Error', ErrorIcon],
  ['Home', HomeIcon],
  ['User', UserIcon],
] as const;

export default function IconsExample() {
  return (
    <div className="icons-demo">
      <section>
        <h3>内置图标</h3>
        <div className="icon-gallery">
          {icons.map(([name, Icon]) => (
            <div className="icon-gallery__item" key={name}>
              <Icon size={18} />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h3>局部使用 Lucide</h3>
        <div className="demo-inline">
          <Button icon={<Search size={16} strokeWidth={1.5} />}>搜索</Button>
          <Button variant="danger" icon={<Trash2 size={16} />}>
            删除
          </Button>
        </div>
      </section>
      <section>
        <h3>Provider 全局替换内部图标</h3>
        <MicaProvider
          className="icon-demo__provider"
          icons={{ search: Search, calendar: CalendarDays, close: X, loading: LoaderCircle }}
        >
          <SearchBox placeholder="此搜索图标来自 Lucide" />
          <Button loading>Lucide 加载图标</Button>
        </MicaProvider>
      </section>
    </div>
  );
}
