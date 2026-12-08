import { Link } from 'react-router-dom';
import { CheckCircle2, Cpu, Factory, Ruler } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      {/* Header */}
      <section className="bg-loom-navy py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-loom-gold">
            About MN Looms
          </p>
          <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">
            Industrial Powerloom Weaving Built for Consistency
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            MN Looms is a dedicated powerloom textile manufacturing unit supplying uniform,
            precision-woven fabrics to apparel manufacturers, uniform suppliers, textile
            processors, and fabric wholesalers.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-loom-stone bg-white p-3 shadow-sm">
            <img
              src="/images/about-mill.svg"
              alt="MN Looms Powerloom Manufacturing Unit"
              className="w-full rounded-2xl object-cover"
            />
          </div>

          <div>
            <h2 className="font-serif text-3xl font-bold text-loom-navy">
              From Beam Warping to Finished Roll Inspection
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Modern garment production demands fabrics with predictable shrinkage, exact reed-pick
              construction, and clean selvedges. Our powerloom floor operates high-speed shuttleless
              and rapier looms calibrated for tight GSM tolerances across cotton poplin, twill,
              greige cambric, sateen, linen blends, and heavy canvas.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <span>
                  <strong>Direct Mill Production:</strong> No middlemen markups — source straight
                  from our weaving floor.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <span>
                  <strong>Repeatable Specifications:</strong> Exact EPI/PPI thread counts and
                  consistent width from roll to roll.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-loom-copper" />
                <span>
                  <strong>Sampling & Bulk Support:</strong> Order trial meterage online or send a
                  bulk manufacturing enquiry directly to our mill desk.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* 3 Process Cards */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-loom-stone bg-white p-7">
            <Cpu className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-loom-navy">
              1. Yarn & Beam Prep
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Combed and carded yarns undergo controlled warping and sizing to withstand high-speed
              powerloom tension without breakage.
            </p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-white p-7">
            <Factory className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-loom-navy">
              2. High-Speed Weaving
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Air-jet and rapier powerlooms interlace warp and weft with electronic stop-motion
              sensors to prevent weaving defects.
            </p>
          </div>
          <div className="rounded-2xl border border-loom-stone bg-white p-7">
            <Ruler className="h-7 w-7 text-loom-copper" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-loom-navy">
              3. Roll Inspection & Dispatch
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Every woven batch is rolled, checked on illuminated inspection tables for GSM and
              width uniformity, and packed for dispatch.
            </p>
          </div>
        </div>

        <div className="mt-14 rounded-3xl bg-loom-sand p-8 text-center sm:p-12">
          <h2 className="font-serif text-3xl font-bold text-loom-navy">
            Ready to Source from MN Looms?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
            Browse our ready-stock woven fabrics or reach out for custom constructions and bulk
            bale quotes.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              to="/shop"
              className="rounded-full bg-loom-copper px-7 py-3 text-sm font-semibold text-white transition hover:bg-loom-copper-dark"
            >
              Browse Fabrics
            </Link>
            <Link
              to="/contact"
              className="rounded-full bg-loom-navy px-7 py-3 text-sm font-semibold text-white transition hover:bg-loom-navy-light"
            >
              Send an Enquiry
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
