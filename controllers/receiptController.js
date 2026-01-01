import PDFDocument from 'pdfkit';
import Receipt from '../models/Receipt.js';
import Donation from '../models/Donation.js';

// Dark Emerald Theme
const COLORS = {
    bg: '#0f172a',
    card: '#1e293b',
    emerald: '#10b981',
    emeraldDark: '#059669',
    border: '#334155',
    text: '#f1f5f9',
    muted: '#94a3b8',
    white: '#ffffff'
};

/**
 * @desc    Get receipt by donation ID
 * @route   GET /api/receipts/donation/:donationId
 * @access  Private
 */
export const getReceiptByDonation = async (req, res) => {
    try {
        const receipt = await Receipt.findOne({ donationId: req.params.donationId })
            .populate('donationId');

        if (!receipt) {
            return res.status(404).json({ success: false, message: 'Receipt not found' });
        }

        res.status(200).json({ success: true, data: { receipt } });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching receipt',
            error: error.message
        });
    }
};

/**
 * @desc    Download receipt as PDF
 * @route   GET /api/receipts/download/:receiptId
 * @access  Private
 */
export const downloadReceipt = async (req, res) => {
    try {
        const receipt = await Receipt.findById(req.params.receiptId)
            .populate('donationId');

        if (!receipt) {
            return res.status(404).json({ success: false, message: 'Receipt not found' });
        }

        const doc = new PDFDocument({ size: 'A4', margin: 40 });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=Pakistan-Receipt-${receipt.receiptNumber}.pdf`
        );

        doc.pipe(res);

        // ======================
        // BACKGROUND
        // ======================
        doc.rect(0, 0, 612, 842).fill(COLORS.bg);

        // ======================
        // HEADER
        // ======================
        doc
            .rect(0, 0, 612, 110)
            .fill(COLORS.emeraldDark); // darkest emerald base

        doc
            .rect(0, 0, 612, 55)
            .fillOpacity(0.6)
            .fill(COLORS.emerald) // mid-tone emerald
            .fillOpacity(1);

        doc
            .rect(0, 0, 612, 28)
            .fillOpacity(0.4)
            .fill(COLORS.emeraldLight) // light emerald highlight
            .fillOpacity(1);

        // Shadow-like effect for main text
        doc
            .font('Helvetica-Bold')
            .fontSize(32)
            .fillColor(COLORS.emeraldDark)
            .text('Pakistan Welfare', 42, 32); // slightly offset shadow

        doc
            .fontSize(32)
            .fillColor(COLORS.white)
            .text('Pakistan Welfare', 40, 30); // main text on top

        // Subtext with layered glow effect
        doc
            .fontSize(10)
            .font('Helvetica-Bold')
            .fillColor(COLORS.emeraldLight)
            .text('International Trust', 40, 65);

        doc
            .fontSize(10)
            .font('Helvetica')
            .fillColor(COLORS.white)
            .text('Donation & Zakat Platform', 40, 80);

        // "OFFICIAL RECEIPT" badge with gradient feel
        doc
            .roundedRect(400, 35, 180, 40, 8)
            .fillOpacity(0.15)
            .fill(COLORS.emeraldLight)
            .fillOpacity(1);

        doc
            .font('Helvetica-Bold')
            .fontSize(16)
            .fillColor(COLORS.white)
            .text('OFFICIAL RECEIPT', 400, 45, { align: 'center', width: 180 });

        // ======================
        // RECEIPT META
        // ======================
        let y = 140;

        doc
            .roundedRect(40, y, 532, 60, 8)
            .fill(COLORS.card);

        doc
            .fontSize(9)
            .fillColor(COLORS.muted)
            .text('RECEIPT NO', 60, y + 15)
            .text('DATE', 360, y + 15);

        doc
            .fontSize(14)
            .fillColor(COLORS.text)
            .font('Helvetica-Bold')
            .text(receipt.receiptNumber, 60, y + 30)
            .text(
                new Date(receipt.date).toLocaleDateString(),
                360,
                y + 30
            );

        // ======================
        // DONOR INFO
        // ======================
        y += 90;

        doc
            .fontSize(12)
            .fillColor(COLORS.emerald)
            .font('Helvetica-Bold')
            .text('Donor Information', 40, y);

        y += 15;

        doc
            .roundedRect(40, y, 532, 80, 8)
            .fill(COLORS.card);

        doc
            .fontSize(9)
            .fillColor(COLORS.muted)
            .font('Helvetica')
            .text('Full Name', 60, y + 15)
            .text('Email', 300, y + 15);

        doc
            .fontSize(14)
            .fillColor(COLORS.text)
            .font('Helvetica-Bold')
            .text(receipt.donorName, 60, y + 35)
            .font('Helvetica')
            .fontSize(11)
            .text(receipt.donationId?.donorEmail || 'N/A', 300, y + 38);

        // ======================
        // DONATION DETAILS
        // ======================
        y += 110;

        doc
            .fontSize(12)
            .fillColor(COLORS.emerald)
            .font('Helvetica-Bold')
            .text('Donation Details', 40, y);

        y += 15;

        doc
            .roundedRect(40, y, 532, 90, 8)
            .fill(COLORS.card);

        const details = [
            ['Type', receipt.donationType],
            ['Category', receipt.donationCategory],
            ['Payment Method', receipt.donationId?.paymentMethod || 'N/A']
        ];

        details.forEach((item, i) => {
            doc
                .fontSize(9)
                .fillColor(COLORS.muted)
                .font('Helvetica')
                .text(item[0], 60 + i * 170, y + 20);

            doc
                .fontSize(13)
                .fillColor(COLORS.text)
                .font('Helvetica-Bold')
                .text(item[1], 60 + i * 170, y + 45);
        });

        // ======================
        // AMOUNT
        // ======================
        y += 120;

        doc
            .roundedRect(40, y, 532, 80, 10)
            .fill(COLORS.emeraldDark);

        doc
            .fontSize(10)
            .fillColor(COLORS.white)
            .font('Helvetica')
            .text('TOTAL AMOUNT', 0, y + 18, { align: 'center' });

        doc
            .fontSize(36)
            .font('Helvetica-Bold')
            .text(
                `Rs. ${receipt.amount.toLocaleString()}`,
                0,
                y + 35,
                { align: 'center' }
            );

        // ======================
        // THANK YOU
        // ======================
        y += 110;

        doc
            .roundedRect(40, y, 532, 70, 8)
            .fill(COLORS.card);

        doc
            .fontSize(14)
            .fillColor(COLORS.emerald)
            .font('Helvetica-Bold')
            .text('جَزَاكَ اللهُ خَيْرًا', 0, y + 18, { align: 'center' });

        doc
            .fontSize(10)
            .fillColor(COLORS.text)
            .font('Helvetica-Oblique')
            .text(
                'Thank you for supporting Pakistan Welfare.',
                0,
                y + 40,
                { align: 'center' }
            );

        // ======================
        // FOOTER
        // ======================
        doc
            .fontSize(8)
            .fillColor(COLORS.muted)
            .font('Helvetica')
            .text(
                'This is a system-generated receipt. No signature required.',
                40,
                y + 90,
                { align: 'center', width: 532 }
            );


        doc.end();
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error generating PDF',
            error: error.message
        });
    }
};
