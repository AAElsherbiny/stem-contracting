import useTitle from "../useTitle";

// Cream title band used at the top of every inner page.
export default function PageHeader({ title, tabTitle = title, children }) {
  useTitle(tabTitle);
  return (
    <div className="border-b border-line bg-cream-50">
      <div className="wrap py-5 lg:py-6">
        <h1 className="title-lg">{title}</h1>
        {children && <p className="text-body mt-1 max-w-[640px] text-muted">{children}</p>}
      </div>
    </div>
  );
}
