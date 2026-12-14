import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { TextBox } from './TextBox';
import { useMica } from '../theme/MicaProvider';
import { InfoIcon } from '../internal/icons';
import { ProgressBar } from './ProgressBar';

export interface MessagerOptions {
  title?: ReactNode;
  content?: ReactNode;
  icon?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  defaultValue?: string;
  placeholder?: string;
}

export interface MessagerProgressOptions extends MessagerOptions {
  value?: number;
  max?: number;
  closable?: boolean;
}

export interface MessagerProgressHandle {
  update: (value: number, text?: ReactNode) => void;
  close: () => void;
}

export interface MessagerApi {
  alert: (options: MessagerOptions | ReactNode) => Promise<void>;
  confirm: (options: MessagerOptions | ReactNode) => Promise<boolean>;
  prompt: (options?: MessagerOptions | ReactNode) => Promise<string | null>;
  progress: (options?: MessagerProgressOptions) => MessagerProgressHandle;
}

const MessagerContext = createContext<MessagerApi | null>(null);

interface Request {
  id: number;
  kind: 'alert' | 'confirm' | 'prompt';
  options: MessagerOptions;
  resolve: (value: unknown) => void;
}

export interface MessagerProviderProps {
  children: ReactNode;
}

export function MessagerProvider({ children }: MessagerProviderProps) {
  const { locale } = useMica();
  const [queue, setQueue] = useState<Request[]>([]);
  const [current, setCurrent] = useState<Request | null>(null);
  const [input, setInput] = useState('');
  const [progressState, setProgressState] = useState<
    (MessagerProgressOptions & { text?: ReactNode }) | null
  >(null);

  useEffect(() => {
    if (current || queue.length === 0) return;
    const [next, ...rest] = queue;
    setQueue(rest);
    setCurrent(next ?? null);
    setInput(next?.options.defaultValue ?? '');
  }, [current, queue]);

  const enqueue = useCallback(
    (kind: Request['kind'], options: MessagerOptions | ReactNode): Promise<unknown> => {
      const normalized: MessagerOptions =
        options !== null &&
        typeof options === 'object' &&
        ('content' in options || 'title' in options || 'defaultValue' in options)
          ? (options as MessagerOptions)
          : { content: options as ReactNode };
      return new Promise((resolve) => {
        setQueue((items) => [
          ...items,
          { id: Date.now() + Math.random(), kind, options: normalized, resolve },
        ]);
      });
    },
    [],
  );

  const alert = useCallback(
    (options: MessagerOptions | ReactNode) => enqueue('alert', options).then(() => undefined),
    [enqueue],
  );
  const confirm = useCallback(
    (options: MessagerOptions | ReactNode) => enqueue('confirm', options) as Promise<boolean>,
    [enqueue],
  );
  const prompt = useCallback(
    (options: MessagerOptions | ReactNode = '') =>
      enqueue('prompt', options) as Promise<string | null>,
    [enqueue],
  );

  const progress = useCallback((options: MessagerProgressOptions = {}) => {
    setProgressState({ ...options, text: options.content });
    return {
      update: (value: number, text?: ReactNode) => {
        setProgressState((current) => (current ? { ...current, value, text } : current));
      },
      close: () => setProgressState(null),
    };
  }, []);

  function close(result: boolean) {
    if (!current) return;
    if (current.kind === 'alert') current.resolve(undefined);
    else if (current.kind === 'confirm') current.resolve(result);
    else current.resolve(result ? input : null);
    setCurrent(null);
  }

  return (
    <MessagerContext.Provider value={{ alert, confirm, prompt, progress }}>
      {children}
      <Dialog
        open={Boolean(current)}
        onOpenChange={() => close(false)}
        title={
          current?.options.title ??
          (current?.kind === 'confirm' ? locale.confirmTitle : locale.messageTitle)
        }
        width={400}
        footer={
          <>
            {current?.kind !== 'alert' && (
              <Button onClick={() => close(false)}>
                {current?.options.cancelText ?? locale.cancelText}
              </Button>
            )}
            <Button variant="primary" onClick={() => close(true)}>
              {current?.options.confirmText ?? locale.confirmText}
            </Button>
          </>
        }
      >
        <div className="mica-messager__content">
          <span className="mica-messager__icon">{current?.options.icon ?? <InfoIcon />}</span>
          <div>{current?.options.content}</div>
        </div>
        {current?.kind === 'prompt' && (
          <TextBox
            value={input}
            onChange={setInput}
            placeholder={current.options.placeholder}
            autoFocus
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                close(true);
              }
            }}
          />
        )}
      </Dialog>
      <Dialog
        open={Boolean(progressState)}
        onOpenChange={() => setProgressState(null)}
        title={progressState?.title ?? locale.messageTitle}
        width={420}
        closable={progressState?.closable ?? true}
        closeOnEscape={progressState?.closable ?? true}
        closeOnMaskClick={false}
        footer={
          progressState?.closable === false ? undefined : (
            <Button onClick={() => setProgressState(null)}>{locale.closeText}</Button>
          )
        }
      >
        {progressState?.text && <div className="mica-messager__content">{progressState.text}</div>}
        <ProgressBar value={progressState?.value ?? 0} max={progressState?.max ?? 100} />
      </Dialog>
    </MessagerContext.Provider>
  );
}

export function useMessager(): MessagerApi {
  const value = useContext(MessagerContext);
  if (!value) throw new Error('useMessager must be used inside MessagerProvider');
  return value;
}
