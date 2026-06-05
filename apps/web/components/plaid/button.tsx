"use client";

import { useCallback, useState } from "react";
import { PlaidLinkOnSuccessMetadata, usePlaidLink } from "react-plaid-link";
import { Button } from "../ui/button";
import api from "@/lib/axios";
import { useQueryClient } from "@tanstack/react-query";

export function ConnectBankButton() {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const queryClient = useQueryClient();

  const getLinkToken = async () => {
    setLoading(true);

    try {
      const response = await api.post<{ linkToken: string }>(
        "/plaid/create-link-token",
      );
      setLinkToken(response.data.linkToken);
    } finally {
      setLoading(false);
    }
  };

  const onSuccess = useCallback(
    async (publicToken: string, metadata: PlaidLinkOnSuccessMetadata) => {
      setLinkToken(null);
      setSyncing(true);
      console.log(metadata);
      try {
        const response = await api.post<{
          accountIds: string[];
        }>("/plaid/exchange-token", {
          publicToken,
          accounts: metadata.accounts,
        });
        for (const accountId of response.data.accountIds) {
          await api.post("/plaid/sync-transactions", { accountId });
        }

        await queryClient.invalidateQueries({ queryKey: ["all-accounts"] });
      } finally {
        setSyncing(false);
      }
    },
    [queryClient],
  );

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess,
    onExit: () => setLinkToken(null),
  });
  const handleClick = async () => {
    if (!linkToken) {
      await getLinkToken();
    }
  };
  if (linkToken && ready) {
    open();
  }

  return (
    <Button
      className="py-5 px-4 cursor-pointer bg-[#8B1515]"
      onClick={handleClick}
      disabled={loading || syncing}
    >
      {loading
        ? "Connecting account(s)..."
        : syncing
          ? "Syncing transactions..."
          : "Connect Bank Account"}
    </Button>
  );
}
