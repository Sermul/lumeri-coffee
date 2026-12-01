import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useLanguage } from '@/Contexts/LanguageContext';
import { useSharedProps } from '@/Hooks/useSharedProps';
import { translatePaymentMessage } from '@/lib/paymentMessages';

export function FlashMessage() {
    const { t } = useLanguage();
    const { flash } = useSharedProps();
    const [dismissedKey, setDismissedKey] = useState<string | null>(null);

    const activeMessage = flash.error
        ? { type: 'error' as const, text: translatePaymentMessage(flash.error, t) }
        : flash.success
          ? {
                type: 'success' as const,
                text: translatePaymentMessage(flash.success, t),
            }
          : null;

    const currentKey = activeMessage
        ? `${activeMessage.type}:${activeMessage.text}`
        : null;

    useEffect(() => {
        setDismissedKey(null);
    }, [currentKey]);

    if (!activeMessage || currentKey === dismissedKey) {
        return null;
    }

    const isError = activeMessage.type === 'error';

    return (
        <div className="lumeri-container pt-4">
            <div
                role="status"
                aria-live="polite"
                className={`flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-sm transition-colors ${
                    isError
                        ? 'border-destructive/30 bg-destructive/10 text-destructive'
                        : 'border-caramel/40 bg-pure-white text-espresso'
                }`}
            >
                <div className="flex items-start gap-2.5">
                    {isError ? (
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    ) : (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-caramel" />
                    )}
                    <p className="leading-relaxed">{activeMessage.text}</p>
                </div>

                <button
                    type="button"
                    onClick={() => setDismissedKey(currentKey)}
                    aria-label="Dismiss notification"
                    className="rounded p-1 text-current/70 transition-colors hover:bg-espresso/5 hover:text-current"
                >
                    <X className="size-4" />
                </button>
            </div>
        </div>
    );
}
