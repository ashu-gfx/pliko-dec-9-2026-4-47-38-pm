import { useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { BIKES, CONFIG_TABS, type BagItem } from '../data/bikes';
import { BikeIllustration } from './BikeIllustration';

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onSelectBike: (bikeIndex: number) => void;
}

export function BagDrawer({
  open,
  items,
  onClose,
  onRemove,
  onSelectBike,
}: BagDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.bike.priceValue, 0);

  const getLabelFor = (tabId: keyof BagItem['config'], optionId: string) => {
    const tab = CONFIG_TABS.find((t) => t.id === tabId);
    return tab?.options.find((o) => o.id === optionId)?.label ?? optionId;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="absolute inset-0 bg-[#0E1426]/25 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside className="relative z-10 w-full max-w-[440px] h-full bg-[#EFF1F4] text-[#0E1426] flex flex-col border-l border-[#DFE3EC]">
        <div className="flex items-center justify-between px-7 py-6 border-b border-[#DFE3EC]">
          <div>
            <h2 className="text-[22px] font-semibold tracking-[-0.015em]">
              Your Bag{' '}
              <span className="text-[#0E1426]/55 font-normal tabular-nums">
                ({items.length})
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full border border-[#0E1426]/20 flex items-center justify-center hover:bg-[#0E1426] hover:text-[#EFF1F4] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-[16px] text-[#0E1426]/65">Your bag is empty.</p>
              <p className="mt-2 text-[14px] text-[#0E1426]/50">
                Select any bike model and press + to add it.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-[14px] border border-[#E4E7EE] p-4 flex items-center gap-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectBike(item.bike.index);
                    onClose();
                  }}
                  className="w-24 aspect-[986/666] shrink-0 rounded-lg p-1.5 cursor-pointer"
                  style={{ backgroundColor: item.bike.tint }}
                  aria-label={`View ${item.bike.label}`}
                >
                  <BikeIllustration bike={item.bike} config={item.config} />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[16px] font-semibold tracking-[-0.01em] truncate">
                      {item.bike.label}
                    </h3>
                    <span className="text-[15px] font-medium tabular-nums shrink-0">
                      {item.bike.price}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#0E1426]/60 leading-relaxed">
                    {getLabelFor('wheels', item.config.wheels)} ·{' '}
                    {getLabelFor('saddle', item.config.saddle)} saddle ·{' '}
                    {getLabelFor('handlebar', item.config.handlebar)} bar ·{' '}
                    {item.config.basket === 'none'
                      ? 'No basket'
                      : `${getLabelFor('basket', item.config.basket)} basket`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Remove ${item.bike.label} from bag`}
                  className="p-2 text-[#0E1426]/45 hover:text-[#0E1426] transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="px-7 py-6 border-t border-[#DFE3EC] bg-white">
          <div className="flex items-baseline justify-between mb-4">
            <span className="text-[14px] text-[#0E1426]/60">Estimated subtotal</span>
            <span className="text-[22px] font-semibold tabular-nums">
              ${subtotal.toLocaleString('en-US')}
            </span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onClose}
            className="w-full py-3.5 rounded-full text-[14px] font-medium text-white transition-opacity disabled:opacity-40 cursor-pointer"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            Continue browsing bikes
          </button>
        </div>
      </aside>
    </div>
  );
}

interface JournalModalProps {
  open: boolean;
  onClose: () => void;
  onSelectBike: (bikeIndex: number) => void;
}

export function JournalModal({ open, onClose, onSelectBike }: JournalModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Pliko Journal"
    >
      <div
        className="absolute inset-0 bg-[#0E1426]/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-[680px] max-h-[85vh] overflow-y-auto bg-[#EFF1F4] text-[#0E1426] rounded-[24px] border border-[#DFE3EC] p-8 md:p-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[13px] text-[#0E1426]/55">Pliko Journal · Issue 04</p>
            <h2 className="mt-1 text-[34px] md:text-[42px] font-bold leading-[1.02] tracking-[-0.015em]">
              Five bikes built{' '}
              <span className="font-serif-italic font-normal text-[1.12em]">
                for every ride
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close journal"
            className="w-9 h-9 rounded-full border border-[#0E1426]/20 flex items-center justify-center hover:bg-[#0E1426] hover:text-[#EFF1F4] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-5 text-[15px] leading-[1.65] text-[#0E1426]/75">
          From carbon road racers and trail hardtails to our signature compact folding
          commuter, each Pliko bicycle shares balanced geometry, custom wheelsets, and
          modular cockpit hardware.
        </p>

        <div className="mt-7 divide-y divide-[#DFE3EC] border-t border-b border-[#DFE3EC]">
          {BIKES.map((bike) => (
            <button
              key={bike.index}
              type="button"
              onClick={() => {
                onSelectBike(bike.index);
                onClose();
              }}
              className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:opacity-75 transition-opacity cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{ backgroundColor: bike.panel }}
                />
                <span className="text-[15px] font-semibold">{bike.label}</span>
                <span className="text-[13px] text-[#0E1426]/55 truncate hidden sm:inline">
                  {bike.tagline} 
                </span>
              </div>
              <div className="flex items-center gap-4 text-[13px] text-[#0E1426]/65 tabular-nums shrink-0">
                <span>{bike.weight}</span>
                <span>{bike.range}</span>
                <span className="font-semibold text-[#0E1426]">{bike.price}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
