import { useState } from 'react';
import { MONETIZATION_TIERS, TEAM_WAVES } from '../data/roadmapData';

export function BusinessView() {
  // Interactive MRR Scenario Modeler anchored to Q4 2028 targets
  const [activeConsumerUsers, setActiveConsumerUsers] = useState(180000);
  const [paidConversionPct, setPaidConversionPct] = useState(3.2);
  const [familySharePct, setFamilySharePct] = useState(25);
  const [enterpriseDevices, setEnterpriseDevices] = useState(2000);
  const [enterprisePrice, setEnterprisePrice] = useState(20);

  const paidAccounts = Math.round(activeConsumerUsers * (paidConversionPct / 100));
  const familyAccounts = Math.round(paidAccounts * (familySharePct / 100));
  const proAccounts = Math.max(0, paidAccounts - familyAccounts);

  const consumerMrr = proAccounts * 5 + familyAccounts * 10;
  const enterpriseMrr = enterpriseDevices * enterprisePrice;
  const totalMrr = consumerMrr + enterpriseMrr;
  const enterpriseMixPct = totalMrr > 0 ? Math.round((enterpriseMrr / totalMrr) * 100) : 0;

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Monetization Rollout & Team Plan
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
          Consumer security typically converts below 3%. Family ($10/mo for 5 devices) is the ARPU and retention lever and must not slip past Q1 2028; Enterprise ($15–25/device/mo) drives 40% of revenue by Q4 2028.
        </p>
      </div>

      {/* Monetization Rollout Cards */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
          Tiered Pricing & Release Gates
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {MONETIZATION_TIERS.map((tier) => (
            <article
              key={tier.tier}
              className={`bg-white dark:bg-slate-900 rounded-xl p-6 flex flex-col justify-between border ${
                tier.highlight
                  ? 'border-teal-600 dark:border-teal-500'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                    {tier.tier}
                  </h3>
                  <span className="text-xs font-mono tabular-nums text-teal-700 dark:text-teal-400">
                    Live {tier.liveDate}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {tier.audience}
                </p>

                <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                  {tier.price}
                </p>

                <ul className="mt-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {tier.unlocks.map((feature) => (
                    <li key={feature} className="leading-relaxed">
                      · {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Release Gate
                </p>
                <p className="text-xs text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                  {tier.gate}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive MRR Mix Explorer */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Revenue Mix Sensitivity Explorer
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Model consumer conversion, Family mix, and Enterprise fleet seats against the Q3 2028 ($50k MRR) and Q4 2028 ($100k MRR, 40% enterprise) plan targets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveConsumerUsers(180000);
              setPaidConversionPct(3.2);
              setFamilySharePct(25);
              setEnterpriseDevices(2000);
              setEnterprisePrice(20);
            }}
            className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline self-start whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset to Q4 2028 Target
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label className="font-medium text-slate-800 dark:text-slate-200">
                  Consumer MAU
                </label>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {activeConsumerUsers.toLocaleString()} users
                </span>
              </div>
              <input
                type="range"
                min={50000}
                max={350000}
                step={10000}
                value={activeConsumerUsers}
                onChange={(e) => setActiveConsumerUsers(Number(e.target.value))}
                className="w-full accent-teal-700 dark:accent-teal-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label className="font-medium text-slate-800 dark:text-slate-200">
                  Free-to-Paid Conversion
                </label>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {paidConversionPct.toFixed(1)}% ({paidAccounts.toLocaleString()} paid accounts)
                </span>
              </div>
              <input
                type="range"
                min={1.5}
                max={6.0}
                step={0.1}
                value={paidConversionPct}
                onChange={(e) => setPaidConversionPct(Number(e.target.value))}
                className="w-full accent-teal-700 dark:accent-teal-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label className="font-medium text-slate-800 dark:text-slate-200">
                  Paid Accounts on Family ($10/mo)
                </label>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {familySharePct}% Family · {100 - familySharePct}% Pro
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={60}
                step={5}
                value={familySharePct}
                onChange={(e) => setFamilySharePct(Number(e.target.value))}
                className="w-full accent-teal-700 dark:accent-teal-500 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label className="font-medium text-slate-800 dark:text-slate-200">
                    Enterprise Seats
                  </label>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {enterpriseDevices.toLocaleString()} devices
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={5000}
                  step={100}
                  value={enterpriseDevices}
                  onChange={(e) => setEnterpriseDevices(Number(e.target.value))}
                  className="w-full accent-teal-700 dark:accent-teal-500 cursor-pointer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label className="font-medium text-slate-800 dark:text-slate-200">
                    Enterprise Seat Price
                  </label>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    ${enterprisePrice}/device/mo
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={25}
                  step={1}
                  value={enterprisePrice}
                  onChange={(e) => setEnterprisePrice(Number(e.target.value))}
                  className="w-full accent-teal-700 dark:accent-teal-500 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-6 lg:pt-0 lg:pl-8 space-y-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Modeled Total MRR</p>
              <p className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 mt-1">
                ${totalMrr.toLocaleString()}
              </p>
              <p className="text-xs font-mono tabular-nums text-teal-700 dark:text-teal-400 mt-1">
                ARR ${(totalMrr * 12).toLocaleString()} · {enterpriseMixPct}% Enterprise mix
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 text-xs">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  Pro ($5/mo · {proAccounts.toLocaleString()} accts)
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  ${(proAccounts * 5).toLocaleString()}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  Family ($10/mo · {familyAccounts.toLocaleString()} accts)
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  ${(familyAccounts * 10).toLocaleString()}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  Enterprise (${enterprisePrice} · {enterpriseDevices.toLocaleString()} seats)
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  ${enterpriseMrr.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team & Hiring Plan */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
              Team & Hiring Ramp
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Target headcount trajectory: 5 in Q1 2027 → 9 at v1.0 launch → ~16 by end of 2028.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4 w-32">Window</th>
                  <th className="py-3 px-4">Roles Added</th>
                  <th className="py-3 px-4">Strategic Rationale</th>
                  <th className="py-3 px-4 text-right w-28">Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {TEAM_WAVES.map((wave) => (
                  <tr key={wave.when} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4 align-top font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-400 whitespace-nowrap">
                      {wave.when}
                    </td>
                    <td className="py-3.5 px-4 align-top text-sm font-medium text-slate-900 dark:text-slate-100">
                      {wave.hires.join(' · ')}
                    </td>
                    <td className="py-3.5 px-4 align-top text-slate-600 dark:text-slate-400 leading-relaxed">
                      {wave.why}
                    </td>
                    <td className="py-3.5 px-4 align-top text-right font-mono tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      +{wave.addedCount} roles
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
