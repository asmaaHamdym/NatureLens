import { useState } from "react";
import Image from "next/image";
import Modal from "@/components/modal";
import { Button } from "@/components/ui/button";
import { clearHistory, loadHistory, type HistoryItem } from "@/lib/history";

type Props = { onSelect: (item: HistoryItem) => void; onClose: () => void };

export default function HistoryDialog({ onSelect, onClose }: Props) {
  const [items, setItems] = useState(loadHistory);

  return (
    <Modal title="Your finds" onClose={onClose}>
      {items.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">
          Nothing here yet. Photos you identify are saved in this browser.
        </p>
      ) : (
        <>
          <ul className="max-h-[60vh] space-y-2 overflow-y-auto">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="flex w-full items-center gap-4 rounded-lg p-2 text-left hover:bg-secondary"
                >
                  <Image
                    src={item.photo}
                    alt=""
                    width={64}
                    height={64}
                    unoptimized
                    className="size-16 rounded-md object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{item.species.commonName}</span>
                    <span className="block text-sm text-muted-foreground">
                      {new Date(item.savedAt).toLocaleDateString()}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t pt-4 text-sm text-muted-foreground">
            Saved only in this browser
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                clearHistory();
                setItems([]);
              }}
            >
              Clear history
            </Button>
          </div>
        </>
      )}
    </Modal>
  );
}
