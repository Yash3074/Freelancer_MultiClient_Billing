import taxSlabsConfig from '../config/taxSlabs.json';

export function convertToINR(amount, currency) {
  const rate = taxSlabsConfig.exchange_rates[currency] || 1.0;
  return Number(amount || 0) * rate;
}

export function calculateGST(subtotal, isInternational) {
  if (isInternational) {
    return { gstAmount: 0, rate: 0, label: 'Export Service (0% GST)' };
  }
  const rate = taxSlabsConfig.gst.standard_rate_percent;
  const gstAmount = (subtotal * rate) / 100;
  return { gstAmount, rate, label: `GST (${rate}%)` };
}

export function calculateAnnualIncomeTax(grossAnnualINR, isSalaried = false) {
  const regime = taxSlabsConfig.tax_regime;
  const standardDeduction = isSalaried ? regime.standard_deduction : 0;
  const taxableIncome = Math.max(0, grossAnnualINR - standardDeduction);

  let grossTax = 0;
  const breakdown = [];

  for (const slab of regime.slabs) {
    if (taxableIncome > slab.min - 1) {
      const minVal = slab.min === 0 ? 0 : slab.min - 1;
      const maxVal = slab.max === null ? taxableIncome : slab.max;
      const slabApplicableIncome = Math.min(taxableIncome, maxVal) - minVal;

      if (slabApplicableIncome > 0) {
        const slabTax = (slabApplicableIncome * slab.rate) / 100;
        grossTax += slabTax;
        breakdown.push({
          slab: slab.max
            ? `₹${slab.min.toLocaleString('en-IN')} - ₹${slab.max.toLocaleString('en-IN')}`
            : `Above ₹${slab.min.toLocaleString('en-IN')}`,
          rate: slab.rate,
          taxableAmount: slabApplicableIncome,
          tax: slabTax,
        });
      }
    }
  }

  let rebate87A = 0;
  if (taxableIncome <= regime.rebate_section_87a.max_taxable_income_threshold) {
    rebate87A = Math.min(grossTax, regime.rebate_section_87a.max_rebate_amount);
  }

  const taxAfterRebate = Math.max(0, grossTax - rebate87A);
  const cess = (taxAfterRebate * regime.cess_percent) / 100;
  const totalTaxLiability = taxAfterRebate + cess;

  return {
    grossAnnualINR,
    taxableIncome,
    grossTax,
    rebate87A,
    cess,
    totalTaxLiability,
    breakdown,
  };
}

export function calculate44ADABenefits(invoices, options = {}) {
  if (!Array.isArray(invoices) || invoices.length === 0) {
    return {
      hasInvoices: false,
      invoiceCount: 0,
      grossReceipts: 0,
      receiptLimit: 7500000,
      presumptiveIncome: 0,
      eligible44ADA: false,
      taxWithout44ADA: 0,
      taxWith44ADA: 0,
      estimatedTaxSaving: 0,
      message: 'Add an invoice to calculate freelancer tax benefits.',
    };
  }

  const isResident = options.isResident !== false;
  const isSpecifiedProfession = options.isSpecifiedProfession !== false;
  const cashReceiptPercentage = Number(options.cashReceiptPercentage || 0);

  const grossReceipts = invoices.reduce(
    (total, inv) => total + Number(inv.amountPaidINR || 0),
    0
  );

  const receiptLimit = cashReceiptPercentage <= 5 ? 7500000 : 5000000;
  const eligible44ADA =
    isResident && isSpecifiedProfession && grossReceipts <= receiptLimit;
  const presumptiveIncome = eligible44ADA ? grossReceipts * 0.5 : grossReceipts;

  const taxWithout44ADA = calculateAnnualIncomeTax(grossReceipts);
  const taxWith44ADA = calculateAnnualIncomeTax(presumptiveIncome);
  const estimatedTaxSaving = Math.max(
    0,
    taxWithout44ADA.totalTaxLiability - taxWith44ADA.totalTaxLiability
  );

  let message;
  if (!isResident) {
    message = '44ADA applies to eligible resident taxpayers.';
  } else if (!isSpecifiedProfession) {
    message = '44ADA applies to specified professions.';
  } else if (grossReceipts > receiptLimit) {
    message = 'Professional receipts exceed the applicable 44ADA limit.';
  } else {
    message =
      'You may be eligible to declare 50% of eligible gross receipts as presumptive professional income under Section 44ADA.';
  }

  return {
    hasInvoices: true,
    invoiceCount: invoices.length,
    grossReceipts,
    receiptLimit,
    presumptiveIncome,
    eligible44ADA,
    taxWithout44ADA: taxWithout44ADA.totalTaxLiability,
    taxWith44ADA: taxWith44ADA.totalTaxLiability,
    estimatedTaxSaving,
    message,
  };
}
