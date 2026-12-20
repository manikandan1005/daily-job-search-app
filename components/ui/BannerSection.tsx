type Banner = { title: string; sub: string; description: string };

export default function BannerSection({ prop }: { prop: Banner }) {
  return (
    <section className="hero rounded-2xl text-center">
      <div className="mx-auto max-w-3xl py-8 sm:py-12">
        <small className="uppercase">{prop.title}</small>
        <h1 className="my-5">{prop.sub}</h1>
        <p className="mx-auto max-w-2xl text-lg">{prop.description}</p>
      </div>
    </section>
  );
}
