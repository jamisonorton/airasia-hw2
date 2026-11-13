"use client";

import { deleteGiftCardAction } from "@/app/actions/gift-cards";
import { Button } from "@/components/ui/button";

type DeleteGiftCardButtonProps = {
  cardId: string;
  cardName: string;
};

export default function DeleteGiftCardButton({
  cardId,
  cardName,
}: DeleteGiftCardButtonProps) {
  return (
    <form
      action={deleteGiftCardAction}
      onSubmit={(event) => {
        if (!window.confirm(`Delete "${cardName}"? This cannot be undone.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="cardId" value={cardId} />
      <Button type="submit" variant="destructive">
        Delete Gift Card
      </Button>
    </form>
  );
}
