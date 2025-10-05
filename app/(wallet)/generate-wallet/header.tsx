import Logo from '@/components/ui/logo';

export default function GenerateWalletHeader() {
  return (
    <div className="flex items-center px-4 pt-4">
      <Logo sidebarExpanded={false}/>
    </div>
  );
}
