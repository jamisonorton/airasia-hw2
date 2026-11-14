"use client";

import { deleteGiftCardAction } from "@/app/actions/gift-cards";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type DeleteGiftCardButtonProps = {
  cardId: string;
  cardName: string;
};

export default function DeleteGiftCardButton({
  cardId,
  cardName,
}: DeleteGiftCardButtonProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button type="button" variant="destructive">
            Delete Gift Card
          </Button>
        }
      />

      <DropdownMenuContent align="end" className="w-72 p-4">
        <form action={deleteGiftCardAction} className="flex flex-col gap-4">
          <input type="hidden" name="cardId" value={cardId} />

          <p className="text-sm">
            Confirm you want to delete <strong>{cardName}</strong>.
          </p>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="confirmDelete" value="yes" required />I
            understand this cannot be undone.
          </label>

          <Button type="submit" variant="destructive">
            Confirm Delete
          </Button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
