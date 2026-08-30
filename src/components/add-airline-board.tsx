"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function AddAirlineBoard() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [iata, setIata] = useState("");
  const [url, setUrl] = useState("");
  const validUrl = /^https?:\/\/.+/.test(url.trim());
  const valid = /^[A-Za-z0-9]{2,3}$/.test(iata.trim()) && validUrl;

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title="Add Airline Details"
        actions={<><Button color="secondary" onClick={() => router.push("/airlines")}>Dismiss</Button><Button disabled={!valid} onClick={() => router.push("/airlines")}>Add Airline Link</Button></>}
      />
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="grid max-w-[780px] gap-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Field><FieldLabel>Airline Name</FieldLabel><Input size="lg" value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter airline name" /></Field>
            <Field><FieldLabel>IATA Code<span className="text-destructive">*</span></FieldLabel><Input size="lg" value={iata} onChange={(event) => setIata(event.target.value.toUpperCase())} placeholder="Enter IATA code" maxLength={3} /></Field>
          </div>
          <Field><FieldLabel>Redirect URL<span className="text-destructive">*</span></FieldLabel><Input size="lg" type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://example.com" /></Field>
          {url && !validUrl && <p className="text-[13px] font-medium text-destructive">Enter a valid URL beginning with http:// or https://.</p>}
        </div>
      </section>
    </div>
  );
}
