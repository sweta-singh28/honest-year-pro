"use client";

import { useRouter } from "next/navigation";
import { useRef, type ChangeEvent } from "react";
import { SUPPORTED_EXTENSIONS } from "@/lib/parse";
import { useImport } from "@/state/use-import";
import { useYear } from "@/state/year-context";
import { useGreeting } from "./greeting";
import { HomeComposer } from "./home-composer";
import { HomeProfileForm } from "./home-profile-form";
import { HomeSources } from "./home-sources";
import { HomeStarterCards } from "./home-starter-cards";
import { ErrorMessage, Notice, Progress } from "./ui";

export function ImportView() {
  const { state, dispatch } = useYear();
  const router = useRouter();
  const { addFiles, loadSample, isReading, messages, error } = useImport();
  const greeting = useGreeting(state.profile.name);
  const fileInput = useRef<HTMLInputElement>(null);
  const hasYear = state.entries.length > 0;

  const chooseFiles = (extensions: readonly string[]) => {
    if (!fileInput.current) return;
    fileInput.current.accept = extensions.join(",");
    fileInput.current.click();
  };

  const handleChoice = (event: ChangeEvent<HTMLInputElement>) => {
    void addFiles([...(event.target.files ?? [])]);
    // Clearing the input lets the same file be chosen again after it is fixed.
    event.target.value = "";
  };

  const openSample = async () => {
    if (await loadSample()) router.push("/overview");
  };

  return (
    <div className="flex flex-col gap-4">
      <section className="hero-wash pt-12 pb-6 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">{greeting}</h1>
          <p className="mt-3 text-lg text-muted">
            What happened this year? Add anything that recorded it and see what it adds up to.
          </p>
        </div>
        <div className="mx-auto mt-8 max-w-3xl">
          <HomeComposer
            isReading={isReading}
            onFiles={(files) => void addFiles(files)}
            onChooseFiles={() => chooseFiles(SUPPORTED_EXTENSIONS)}
          />
          <input
            ref={fileInput}
            type="file"
            multiple
            hidden
            disabled={isReading}
            aria-label="Files to add"
            onChange={handleChoice}
          />
          <Progress isActive={isReading}>Reading your files.</Progress>
          <div role="status">
            {messages.length > 0 && (
              <div className="mt-4">
                <Notice>
                  <ul className="text-sm">
                    {messages.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                </Notice>
              </div>
            )}
          </div>
          <ErrorMessage>{error}</ErrorMessage>
        </div>
      </section>

      {hasYear && (
        <div className="grid gap-4 lg:grid-cols-3">
          <HomeSources entries={state.entries} year={state.profile.year} />
          <HomeProfileForm
            profile={state.profile}
            onChange={(profile) => dispatch({ type: "profileChanged", profile })}
          />
        </div>
      )}

      <HomeStarterCards
        hasYear={hasYear}
        isReading={isReading}
        onLoadSample={() => void openSample()}
        onChooseFiles={chooseFiles}
      />
    </div>
  );
}
