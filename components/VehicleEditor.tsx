'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import type { Vehicle, VehicleImage, VehicleStatus } from '@/lib/inventory';
import { vehicleImageSchema } from '@/lib/vehicle-schema';
import { STATUS_LABEL } from '@/lib/format';
import { slugifyVehicle } from '@/lib/vehicle-input';

const fieldClass =
  'mt-2 w-full border border-ivory/15 bg-ink px-3.5 py-3 text-base text-ivory focus:border-champagne';
// The right padding leaves room for the chevron the global select reset draws.
const selectClass =
  'mt-2 w-full border border-ivory/15 bg-ink py-3 pl-3.5 pr-10 text-base text-ivory focus:border-champagne';
const statuses: VehicleStatus[] = ['unverified', 'available', 'reserved', 'sold'];

export function VehicleEditor({ vehicle }: { vehicle?: Vehicle }) {
  const router = useRouter();
  const [brand, setBrand] = useState(vehicle?.brand ?? '');
  const [model, setModel] = useState(vehicle?.model ?? '');
  const [slug, setSlug] = useState(vehicle?.slug ?? '');
  const [year, setYear] = useState(vehicle?.year?.toString() ?? '');
  const [mileage, setMileage] = useState(vehicle?.mileageKm?.toString() ?? '');
  const [engine, setEngine] = useState(vehicle?.engine ?? '');
  const [fuel, setFuel] = useState(vehicle?.fuel ?? '');
  const [transmission, setTransmission] = useState(vehicle?.transmission ?? '');
  const [price, setPrice] = useState(vehicle?.price?.toString() ?? '');
  const [currency, setCurrency] = useState(vehicle?.currency ?? '');
  const [pricePublished, setPricePublished] = useState(vehicle?.pricePublished ?? false);
  const [status, setStatus] = useState<VehicleStatus>(vehicle?.status ?? 'unverified');
  const [published, setPublished] = useState(vehicle?.published ?? false);
  const [description, setDescription] = useState(vehicle?.description ?? '');
  const [equipment, setEquipment] = useState(vehicle?.equipment.join('\n') ?? '');
  const [sourceUrl, setSourceUrl] = useState(vehicle?.sourceUrl ?? '');
  const [postedAt, setPostedAt] = useState(vehicle?.postedAt ?? '');
  const [images, setImages] = useState<VehicleImage[]>(vehicle?.images ?? []);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const generatedSlug =
    brand.trim() && model.trim()
      ? slugifyVehicle(brand, model, year ? Number(year) : null)
      : 'p.sh. audi-a6-2018';

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!files.length) return;
    setUploading(true);
    setError('');
    setNotice('');
    try {
      const uploadSlug = slug || slugifyVehicle(brand, model, year ? Number(year) : null);
      for (const file of files) {
        const body = new FormData();
        body.set('file', file);
        body.set('slug', uploadSlug);
        body.set('alt', `${brand} ${model} ${year}`.trim());
        const response = await fetch('/api/admin/uploads', { method: 'POST', body });
        const result: unknown = await response.json();
        if (!response.ok) {
          const message =
            result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
              ? result.error
              : 'Ngarkimi i fotografisë dështoi.';
          throw new Error(message);
        }
        const parsedImage = vehicleImageSchema.safeParse(result);
        if (!parsedImage.success) throw new Error('Serveri ktheu të dhëna fotografie të pavlefshme.');
        setImages((current) => [...current, parsedImage.data]);
      }
      setNotice('Fotografitë u ngarkuan. Ruani veturën për t’i publikuar.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Ngarkimi dështoi.');
    } finally {
      setUploading(false);
    }
  }

  function reorderImage(index: number, direction: -1 | 1) {
    setImages((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(
        vehicle ? `/api/admin/vehicles/${encodeURIComponent(vehicle.id)}` : '/api/admin/vehicles',
        {
          method: vehicle ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            brand,
            model,
            slug: slug.trim() || undefined,
            year: year ? Number(year) : null,
            mileageKm: mileage ? Number(mileage) : null,
            engine: engine || null,
            fuel: fuel || null,
            transmission: transmission || null,
            price: price ? Number(price) : null,
            currency: currency || null,
            pricePublished,
            status,
            published,
            archived: vehicle?.archived ?? false,
            description,
            equipment: equipment.split('\n').map((item) => item.trim()).filter(Boolean),
            sourceUrl,
            postedAt,
            images,
          }),
        },
      );
      const result: unknown = await response.json();
      if (!response.ok) {
        const message =
          result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
            ? result.error
            : 'Ruajtja e veturës dështoi.';
        throw new Error(message);
      }
      if (!vehicle && result && typeof result === 'object' && 'id' in result && typeof result.id === 'string') {
        router.replace(`/admin/veturat/${encodeURIComponent(result.id)}`);
      }
      setNotice('Ndryshimet u ruajtën.');
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Ruajtja e veturës dështoi.');
    } finally {
      setPending(false);
    }
  }

  const numericField = (label: string, value: string, onChange: (value: string) => void, min = 0, max = 10_000_000) => (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step="1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={fieldClass}
      />
    </label>
  );

  return (
    <form onSubmit={submit} className="mt-10 space-y-10">
      <section className="grid gap-5 border-y border-ivory/10 py-8 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block">
          <span className="eyebrow">Marka *</span>
          <input required maxLength={80} value={brand} onChange={(event) => setBrand(event.target.value)} className={fieldClass} />
        </label>
        <label className="block">
          <span className="eyebrow">Modeli *</span>
          <input required maxLength={120} value={model} onChange={(event) => setModel(event.target.value)} className={fieldClass} />
        </label>
        {numericField('Viti', year, setYear, 1900, 2100)}
        {numericField('Kilometrazhi', mileage, setMileage, 0, 2_000_000)}
        <label className="block">
          <span className="eyebrow">Motori</span>
          <input maxLength={80} value={engine} onChange={(event) => setEngine(event.target.value)} className={fieldClass} />
        </label>
        <label className="block">
          <span className="eyebrow">Karburanti</span>
          <input maxLength={40} value={fuel} onChange={(event) => setFuel(event.target.value)} className={fieldClass} />
        </label>
        <label className="block">
          <span className="eyebrow">Transmisioni</span>
          <input maxLength={40} value={transmission} onChange={(event) => setTransmission(event.target.value)} className={fieldClass} />
        </label>
        {numericField('Çmimi', price, setPrice)}
        <label className="block">
          <span className="eyebrow">Valuta</span>
          <input
            type="text"
            inputMode="text"
            maxLength={3}
            pattern="[A-Z]{3}"
            value={currency ?? ''}
            onChange={(event) => setCurrency(event.target.value.toUpperCase())}
            placeholder="P.sh. EUR"
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="eyebrow">Slug i faqes</span>
          <input
            maxLength={120}
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            placeholder={generatedSlug}
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="eyebrow">Statusi</span>
          <select
            value={status}
            onChange={(event) => {
              const next = statuses.find((value) => value === event.target.value);
              if (next) setStatus(next);
            }}
            className={selectClass}
          >
            {statuses.map((value) => <option key={value} value={value}>{STATUS_LABEL[value]}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="eyebrow">Data e publikimit</span>
          <input type="date" value={postedAt} onChange={(event) => setPostedAt(event.target.value)} className={fieldClass} />
        </label>
        <label className="block">
          <span className="eyebrow">Lidhja e postimit (opsionale)</span>
          <input type="url" maxLength={500} value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} className={fieldClass} />
        </label>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <label className="block">
          <span className="eyebrow">Përshkrimi</span>
          <textarea
            rows={8}
            maxLength={10_000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={`${fieldClass} resize-y`}
          />
        </label>
        <label className="block">
          <span className="eyebrow">Pajisjet (një për rresht)</span>
          <textarea
            rows={8}
            value={equipment}
            onChange={(event) => setEquipment(event.target.value)}
            className={`${fieldClass} resize-y`}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-6 text-sm text-ivory/80">
        <label className="inline-flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={pricePublished} onChange={(event) => setPricePublished(event.target.checked)} className="h-6 w-6 shrink-0 accent-champagne" />
          Shfaq çmimin në faqe
        </label>
        <label className="inline-flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            checked={published}
            onChange={(event) => setPublished(event.target.checked)}
            className="h-6 w-6 shrink-0 accent-champagne"
          />
          Publiko në faqe
        </label>
      </div>
      <p className="-mt-8 text-xs text-muted">
        Përzgjedhja për faqen kryesore menaxhohet veçmas në panelin e kurimit të faqes kryesore.
      </p>

      <section className="border-t border-ivory/10 pt-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Galeria</p>
            <p className="mt-2 text-sm text-muted">JPG, PNG ose WebP deri në 12 MB për fotografi.</p>
          </div>
          <label className="inline-flex min-h-11 cursor-pointer items-center border border-ivory/25 px-5 py-3 text-xs tracking-[0.16em] uppercase text-ivory transition-colors hover:border-champagne hover:text-champagne">
            {uploading ? 'Duke ngarkuar…' : 'Ngarko fotografi'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading}
              onChange={uploadFiles}
              className="sr-only"
            />
          </label>
        </div>
        {images.length > 0 && (
          <ol className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {images.map((image, index) => (
              <li key={`${image.file}-${index}`} className="relative border border-ivory/10">
                <img src={image.file} alt={image.alt} className="aspect-4/3 w-full object-cover" />
                <div className="flex items-center justify-between p-2 text-xs text-muted">
                  <span>{index === 0 ? 'Kryesorja' : `Foto ${index + 1}`}</span>
                  <span className="flex gap-1">
                    <button type="button" aria-label="Zhvendos përpara" disabled={index === 0} onClick={() => reorderImage(index, -1)} className="inline-flex h-11 w-11 items-center justify-center disabled:opacity-30">
                      <ArrowUp className="h-4 w-4" aria-hidden />
                    </button>
                    <button type="button" aria-label="Zhvendos pas" disabled={index === images.length - 1} onClick={() => reorderImage(index, 1)} className="inline-flex h-11 w-11 items-center justify-center disabled:opacity-30">
                      <ArrowDown className="h-4 w-4" aria-hidden />
                    </button>
                    <button type="button" aria-label="Hiq fotografinë" onClick={() => setImages((current) => current.filter((_, i) => i !== index))} className="inline-flex h-11 w-11 items-center justify-center">
                      <Trash2 className="h-4 w-4 hover:text-red-300" aria-hidden />
                    </button>
                  </span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      {notice && <p role="status" className="text-sm text-champagne">{notice}</p>}
      <div className="flex flex-wrap items-center gap-4 border-t border-ivory/10 pt-6">
        <button
          type="submit"
          disabled={pending || uploading}
          className="bg-ivory px-7 py-3 text-xs tracking-[0.18em] uppercase text-ink transition-colors hover:bg-champagne disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? 'Duke ruajtur…' : 'Ruaj veturën'}
        </button>
        <button type="button" onClick={() => router.push('/admin/veturat')} className="inline-flex min-h-11 items-center text-sm text-muted hover:text-ivory">
          Anulo
        </button>
      </div>
    </form>
  );
}
