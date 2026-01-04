'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Pagination from './Pagination';

import { ChevronDown } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

import {
  getPublications,
  Publication,
} from '@/services/publication.service';

export default function PublicationList() {
  /* =======================
     STATE
  ======================= */
  const [data, setData] = useState<Publication[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [sortBy, setSortBy] = useState<'title' | 'cited' | null>(null);
  const [openSort, setOpenSort] = useState(false);
  const [openExport, setOpenExport] = useState(false);
  const [exportType, setExportType] = useState<'csv' | 'pdf' | null>(null);

  const sortRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  /* =======================
     FETCH DATA (API)
  ======================= */
  useEffect(() => {
    setLoading(true);

    getPublications({
      q: query,
      page: currentPage,
      limit: 5,
      sort: sortBy ?? undefined,
    })
      .then((res) => {
        setData(res.data);
        setTotalPages(res.meta.total_pages);
        setSelected([]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [query, currentPage, sortBy]);

  /* =======================
     CLICK OUTSIDE
  ======================= */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setOpenSort(false);
      }
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setOpenExport(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () =>
      document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* =======================
     SELECT LOGIC
  ======================= */
  const allSelected = data.length > 0 && selected.length === data.length;

  const toggleSelectAll = () => {
    setSelected(allSelected ? [] : data.map((p) => p.id));
  };

  const selectedData = data.filter((p) => selected.includes(p.id));

  /* =======================
     EXPORT
  ======================= */
  const exportCSV = () => {
    const headers = ['Title', 'Authors', 'Journal', 'Cited'];
    const rows = selectedData.map((p) => [
      p.title,
      p.authors,
      p.journal,
      p.cited,
    ]);

    const csv =
      [headers, ...rows]
        .map((r) => r.map((v) => `"${v}"`).join(','))
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'publications.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Publication Metadata', 14, 15);

    autoTable(doc, {
      startY: 20,
      head: [['Title', 'Authors', 'Journal', 'Cited']],
      body: selectedData.map((p) => [
        p.title,
        p.authors,
        p.journal,
        p.cited,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [157, 0, 9] },
    });

    doc.save('publications.pdf');
  };

  const sortLabel =
    sortBy === 'title'
      ? 'Title (A–Z)'
      : sortBy === 'cited'
      ? 'Most Cited'
      : 'Sort by';

  /* =======================
     UI
  ======================= */
  return (
    <section className="space-y-4">
      {/* TOP BAR */}
      <div className="flex justify-between items-center">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleSelectAll}
            className="accent-[#9D0009]"
          />
          Select All
          {selected.length > 0 && (
            <span className="text-gray-500">
              (Selected {selected.length})
            </span>
          )}
        </label>

        {/* SORT */}
        <div className="relative" ref={sortRef}>
          <button
            onClick={() => setOpenSort(!openSort)}
            className="bg-red-700 text-white px-4 py-1.5 rounded-full text-sm flex items-center gap-2"
          >
            {sortLabel}
            <ChevronDown className="w-4 h-4" />
          </button>

          {openSort && (
            <div className="absolute right-0 mt-2 w-44 bg-red-50 rounded-xl shadow z-20">
              <button
                onClick={() => setSortBy('title')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-red-700 hover:text-white"
              >
                Title (A–Z)
              </button>
              <button
                onClick={() => setSortBy('cited')}
                className="w-full px-4 py-2 text-left text-sm hover:bg-red-700 hover:text-white"
              >
                Most Cited
              </button>
            </div>
          )}
        </div>
      </div>

      {/* LIST */}
      {loading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : (
        data.map((pub) => (
          <article key={pub.id} className="flex gap-3 border-b pb-3">
            <input
              type="checkbox"
              checked={selected.includes(pub.id)}
              onChange={() =>
                setSelected((prev) =>
                  prev.includes(pub.id)
                    ? prev.filter((i) => i !== pub.id)
                    : [...prev, pub.id]
                )
              }
              className="accent-[#9D0009]"
            />

            <div>
              <Link
                href="/metadata"
                className="text-blue-600 text-sm font-medium hover:underline"
              >
                {pub.title}
              </Link>
              <p className="text-xs text-gray-600">{pub.authors}</p>
              <p className="text-xs text-gray-500">{pub.journal}</p>
              <p className="text-xs text-blue-600">
                Cited by {pub.cited}
              </p>
            </div>
          </article>
        ))
      )}

      {/* PAGINATION */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </section>
  );
}
