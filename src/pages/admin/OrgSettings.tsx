import React, { useState } from 'react';
import { useAppData } from '@/context/AppDataContext';

export function OrgSettings() {
  const { activeOrg, data, setActiveOrg, updateOrgName, resetDemoData } = useAppData();
  const [name, setName] = useState(activeOrg.name);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrgName(name);
  };

  return (
    <div className="meridian-enter max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 flex flex-col gap-6">
      <section>
        <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface">
          Organisation Settings
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Configure workspace identity, active organisation, and local demo state.
        </p>
      </section>

      <form onSubmit={handleSave} className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-col gap-4 shadow-sm">
        <div className="flex flex-col gap-1">
          <label htmlFor="org-select" className="font-label text-label-md text-on-surface">Active Organisation</label>
          <select
            id="org-select"
            value={activeOrg.id}
            onChange={(e) => {
              setActiveOrg(e.target.value);
              const next = data.organisations.find((o) => o.id === e.target.value);
              if (next) setName(next.name);
            }}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
          >
            {data.organisations.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="org-name" className="font-label text-label-md text-on-surface">Organisation Display Name</label>
          <input
            id="org-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-on-primary-container cursor-pointer"
          >
            Save changes
          </button>
        </div>
      </form>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-title text-title-md text-on-surface">Reset Demo Workspace Data</h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Restores seeded courses, quizzes, attempts, assignments, and submissions in this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="px-4 py-2 rounded border border-error text-error font-label text-label-md hover:bg-error-container cursor-pointer"
        >
          Reset demo data
        </button>
      </section>
    </div>
  );
}
