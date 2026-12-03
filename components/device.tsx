export function Device({ caption, children }: { caption?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#E4E4DF] md:px-4 md:py-8">
      {caption ? (
        <p className="mx-auto mb-3 hidden max-w-[390px] text-center font-mono text-[12px] font-medium tracking-[0.04em] text-[#56564F] md:block">{caption}</p>
      ) : null}
      <div className="relative mx-auto min-h-screen w-full max-w-[390px] bg-white md:min-h-[844px] md:rounded-[32px] md:border md:border-[#D5D5CF] md:shadow-[0_0_0_10px_#1B1B19]">
        {children}
      </div>
    </div>
  );
}
