import { useState, useMemo } from 'react';
import { FileUploadZone } from '@/components/FileUploadZone';
import { PropertyDataTable } from '@/components/PropertyDataTable';
import { StatsBar } from '@/components/StatsBar';
import { parseExcelFile, exportToExcel } from '@/lib/excelParser';
import type { PropertyRecord } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, Trash2, Search, Zap, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const [records, setRecords] = useState<PropertyRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [zipFilter, setZipFilter] = useState('');
  const { toast } = useToast();

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (zipFilter && !r.zipCode.includes(zipFilter)) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          r.propertyAddress.toLowerCase().includes(q) ||
          r.ownerName.toLowerCase().includes(q) ||
          r.mailingAddress.toLowerCase().includes(q) ||
          r.pin.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [records, searchQuery, statusFilter, zipFilter]);

  const uniqueZips = useMemo(() => [...new Set(records.map((r) => r.zipCode).filter(Boolean))].sort(), [records]);
  const hasFilters = searchQuery || statusFilter !== 'all' || zipFilter;

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    try {
      const parsed = await parseExcelFile(file);
      setRecords(parsed);
      toast({
        title: 'File loaded',
        description: `${parsed.length} records imported successfully.`,
      });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to parse file',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    exportToExcel(records);
    toast({ title: 'Exported', description: 'Results downloaded as Excel file.' });
  };

  const handleClear = () => {
    setRecords([]);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Search className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display tracking-tight">SkipTrace Pro</h1>
              <p className="text-xs text-muted-foreground">Real Estate Contact Finder</p>
            </div>
          </div>
          {records.length > 0 && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleClear}>
                <Trash2 className="w-4 h-4 mr-1" /> Clear
              </Button>
              <Button size="sm" onClick={handleExport}>
                <Download className="w-4 h-4 mr-1" /> Export
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-4 py-8 space-y-6">
        {records.length === 0 ? (
          <div className="max-w-2xl mx-auto space-y-8 pt-12">
            <div className="text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 flex items-center justify-center">
                <Zap className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-3xl font-bold font-display tracking-tight">
                Skip Trace Your Properties
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Upload your Cook County property data and find owner contact information — phone numbers, emails, and mailing addresses.
              </p>
            </div>
            <FileUploadZone onFileSelect={handleFileSelect} isLoading={isLoading} />
            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                { step: '1', label: 'Upload Excel', desc: 'Property data from Cook County' },
                { step: '2', label: 'Skip Trace', desc: 'Find owner contact info' },
                { step: '3', label: 'Export Results', desc: 'Download enriched data' },
              ].map(({ step, label, desc }) => (
                <div key={step} className="space-y-1">
                  <div className="w-8 h-8 mx-auto rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">
                    {step}
                  </div>
                  <p className="font-semibold text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <StatsBar records={records} />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold font-display">Property Records</h2>
                <p className="text-sm text-muted-foreground">
                  {filteredRecords.length} of {records.length} properties
                  {hasFilters ? ' (filtered)' : ' — ready for skip tracing'}
                </p>
              </div>
              <label className="cursor-pointer">
                <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileSelect(f); }} />
                <Button variant="outline" size="sm" asChild><span>Replace File</span></Button>
              </label>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search address, owner, PIN..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="found">Found</SelectItem>
                  <SelectItem value="not_found">Not Found</SelectItem>
                </SelectContent>
              </Select>
              <Select value={zipFilter || 'all'} onValueChange={(v) => setZipFilter(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="ZIP Code" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ZIPs</SelectItem>
                  {uniqueZips.map((z) => (
                    <SelectItem key={z} value={z}>{z}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={() => { setSearchQuery(''); setStatusFilter('all'); setZipFilter(''); }}>
                  <X className="w-4 h-4 mr-1" /> Clear
                </Button>
              )}
            </div>

            <PropertyDataTable records={filteredRecords} />
          </>
        )}
      </main>
    </div>
  );
};

export default Index;
