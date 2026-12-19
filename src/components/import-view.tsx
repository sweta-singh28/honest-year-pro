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
import { Accent, ErrorMessage, Notice, Progress } from "./ui";

export function ImportView() {
  const { state, dispatch } = useYear();
  const router = useRouter();
  const { addFiles, loadSample, isReading, messages, error } = useImport();
  const greeting = useGreeting();
  const { name } = state.profile;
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
    <div className="stagger flex flex-col gap-5">
      <section className="pt-4 pb-2 sm:pt-10">
        <div className="mx-auto max-w-4xl text-center">
          {hasYear ? (
            <h1 className="text-5xl leading-none font-medium tracking-tighter sm:text-7xl">
              {greeting}
              {name && (
                <>
                  , <Accent>{name}</Accent>
                </>
              )}
            </h1>
          ) : (
            <>
              <h1 className="text-5xl leading-none font-medium tracking-tighter sm:text-8xl">
                Your year, in <Accent>hindsight</Accent>
              </h1>
              <p className="mt-5 text-lg text-ink/80 sm:text-xl">Drop in what you have. Get the honest version back.</p>
            </>
          )}
        </div>
        <div className="mx-auto mt-10 max-w-3xl">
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
        <div className="grid gap-5 lg:grid-cols-3">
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
