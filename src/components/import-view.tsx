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
    <div className="flex flex-col gap-4">
      <section className="hero grid items-end gap-x-12 gap-y-6 p-5 sm:p-10 lg:min-h-112 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl leading-[1.05] font-medium sm:text-6xl">
            {hasYear ? greeting + (name && `, ${name}`) : "See what your year really said"}
          </h1>
          <p className="mt-4 text-lg">
            {hasYear
              ? "Add more, or pick up where you left off."
              : "Add your notes. Get honest insights, each with proof."}
          </p>
        </div>
        <div className="min-w-0">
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
                  <ul className="text-sm text-ink">
                    {messages.map((message) => (
                      <li key={message}>{message}</li>
                    ))}
                  </ul>
                </Notice>
              </div>
            )}
          </div>
          {error && (
            <div className="composer mt-4 px-4 pb-3">
              <ErrorMessage>{error}</ErrorMessage>
            </div>
          )}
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
