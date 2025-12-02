'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Printer, Download, X } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface ReceiptData {
  transactionCode: string;
  date: Date;
  outletName: string;
  outletAddress?: string;
  outletPhone?: string;
  items: ReceiptItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  amountPaid: number;
  changeAmount: number;
  customerName?: string;
  cashierName: string;
}

interface ReceiptProps {
  data: ReceiptData;
  onClose: () => void;
}

const paymentMethodLabels: Record<string, string> = {
  CASH: 'Tunai',
  QRIS: 'QRIS',
  DEBIT: 'Debit',
  CREDIT: 'Kredit',
  E_WALLET: 'E-Wallet',
  TRANSFER: 'Transfer',
  OTHER: 'Lainnya',
};

export function Receipt({ data, onClose }: ReceiptProps) {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handlePrint = () => {
    if (receiptRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        const content = receiptRef.current.innerHTML;
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Struk - ${data.transactionCode}</title>
              <style>
                * {
                  margin: 0;
                  padding: 0;
                  box-sizing: border-box;
                }
                body {
                  font-family: 'Courier New', monospace;
                  font-size: 12px;
                  line-height: 1.4;
                  padding: 10px;
                }
                .receipt {
                  max-width: 300px;
                  margin: 0 auto;
                }
                .text-center {
                  text-align: center;
                }
                .text-bold {
                  font-weight: bold;
                }
                .divider {
                  border-top: 1px dashed #000;
                  margin: 8px 0;
                }
                .divider-solid {
                  border-top: 2px solid #000;
                  margin: 8px 0;
                }
                .flex {
                  display: flex;
                  justify-content: space-between;
                }
                .item-row {
                  margin: 4px 0;
                }
                .mt-8 {
                  margin-top: 8px;
                }
                .mb-8 {
                  margin-bottom: 8px;
                }
                .text-lg {
                  font-size: 14px;
                }
                @media print {
                  body {
                    padding: 0;
                  }
                }
              </style>
            </head>
            <body>
              ${content}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 250);
      }
    }
  };

  const handleDownload = async () => {
    if (!receiptRef.current) return;

    setIsDownloading(true);
    try {
      // Capture the receipt as canvas
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2, // Higher quality
        backgroundColor: '#ffffff',
        logging: false,
      });

      // Calculate dimensions for thermal printer size (80mm width)
      const imgWidth = 80; // mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Create PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [imgWidth, imgHeight],
      });

      // Add image to PDF
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

      // Save PDF
      pdf.save(`Struk-${data.transactionCode}.pdf`);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      alert('Gagal men-download struk. Silakan coba lagi.');
    } finally {
      setIsDownloading(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('id-ID');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header Actions */}
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Struk Pembayaran</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X size={20} />
          </Button>
        </div>

        {/* Receipt Content */}
        <div className="p-6">
          <div
            ref={receiptRef}
            className="bg-white border-2 border-gray-300 rounded-lg p-6 font-mono text-sm"
            style={{ maxWidth: '350px', margin: '0 auto' }}
          >
            {/* Header */}
            <div className="text-center mb-4">
              <h3 className="text-lg font-bold">{data.outletName}</h3>
              {data.outletAddress && (
                <p className="text-xs mt-1">{data.outletAddress}</p>
              )}
              {data.outletPhone && (
                <p className="text-xs">{data.outletPhone}</p>
              )}
            </div>

            <div className="border-t-2 border-dashed border-gray-400 my-3"></div>

            {/* Transaction Info */}
            <div className="mb-3 text-xs">
              <div className="flex justify-between">
                <span>No. Transaksi:</span>
                <span className="font-bold">{data.transactionCode}</span>
              </div>
              <div className="flex justify-between">
                <span>Tanggal:</span>
                <span>{formatDate(data.date)}</span>
              </div>
              <div className="flex justify-between">
                <span>Kasir:</span>
                <span>{data.cashierName}</span>
              </div>
              {data.customerName && (
                <div className="flex justify-between">
                  <span>Pelanggan:</span>
                  <span>{data.customerName}</span>
                </div>
              )}
            </div>

            <div className="border-t-2 border-dashed border-gray-400 my-3"></div>

            {/* Items */}
            <div className="mb-3">
              {data.items.map((item, index) => (
                <div key={index} className="mb-2">
                  <div className="flex justify-between text-xs">
                    <span className="flex-1">{item.name}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span>
                      {item.quantity} x Rp {formatCurrency(item.price)}
                    </span>
                    <span className="font-bold">
                      Rp {formatCurrency(item.subtotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t-2 border-dashed border-gray-400 my-3"></div>

            {/* Totals */}
            <div className="mb-3 text-xs">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>Rp {formatCurrency(data.subtotal)}</span>
              </div>
              {data.discount > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>Diskon:</span>
                  <span>-Rp {formatCurrency(data.discount)}</span>
                </div>
              )}
              {data.tax > 0 && (
                <div className="flex justify-between">
                  <span>Pajak:</span>
                  <span>Rp {formatCurrency(data.tax)}</span>
                </div>
              )}
            </div>

            <div className="border-t-2 border-solid border-gray-900 my-2"></div>

            <div className="flex justify-between font-bold text-base mb-3">
              <span>TOTAL:</span>
              <span>Rp {formatCurrency(data.total)}</span>
            </div>

            <div className="border-t-2 border-dashed border-gray-400 my-3"></div>

            {/* Payment */}
            <div className="mb-3 text-xs">
              <div className="flex justify-between">
                <span>Metode Bayar:</span>
                <span>{paymentMethodLabels[data.paymentMethod] || data.paymentMethod}</span>
              </div>
              {data.paymentMethod === 'CASH' && (
                <>
                  <div className="flex justify-between">
                    <span>Bayar:</span>
                    <span>Rp {formatCurrency(data.amountPaid)}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Kembalian:</span>
                    <span>Rp {formatCurrency(data.changeAmount)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="border-t-2 border-dashed border-gray-400 my-3"></div>

            {/* Footer */}
            <div className="text-center text-xs mt-4">
              <p className="font-bold mb-1">Terima Kasih!</p>
              <p>Barang yang sudah dibeli</p>
              <p>tidak dapat dikembalikan</p>
              <div className="mt-3 text-[10px] text-gray-600">
                <p>Powered by TetaKas.com</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white border-t p-4 flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleDownload}
            disabled={isDownloading}
          >
            {isDownloading ? (
              <>
                <div className="mr-2 w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                Generating...
              </>
            ) : (
              <>
                <Download className="mr-2" size={18} />
                Download PDF
              </>
            )}
          </Button>
          <Button
            className="flex-1"
            onClick={handlePrint}
          >
            <Printer className="mr-2" size={18} />
            Print
          </Button>
        </div>
      </div>
    </div>
  );
}
