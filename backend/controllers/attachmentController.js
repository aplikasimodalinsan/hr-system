const attachmentRepository = require('../repositories/attachmentRepository');
const claimRepository = require('../repositories/claimRepository');
const auditRepository = require('../repositories/auditRepository');
const path = require('path');
const fs = require('fs');

const attachmentController = {
  async upload(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded.' });
      }
      const { claim_id } = req.body;
      if (!claim_id) return res.status(400).json({ error: 'claim_id is required.' });

      const claim = await claimRepository.findById(claim_id);
      if (!claim) return res.status(404).json({ error: 'Claim not found.' });

      const attachment = await attachmentRepository.create({
        claim_id: parseInt(claim_id),
        file_name: req.file.originalname,
        file_path: req.file.path,
        file_type: path.extname(req.file.originalname).replace('.', '').toUpperCase(),
        uploaded_by: req.user.id,
        uploaded_at: new Date(),
      });

      await auditRepository.create({
        user_id: req.user.id,
        action: 'UPLOAD_ATTACHMENT',
        entity_type: 'claim_attachment',
        entity_id: String(attachment.id),
        new_value: { file_name: req.file.originalname, claim_id },
      });

      res.status(201).json(attachment);
    } catch (error) {
      next(error);
    }
  },

  async download(req, res, next) {
    try {
      const attachment = await attachmentRepository.findById(req.params.id);
      if (!attachment) return res.status(404).json({ error: 'Attachment not found.' });

      const filePath = attachment.file_path;
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'File not found on disk.' });
      }
      res.download(filePath, attachment.file_name);
    } catch (error) {
      next(error);
    }
  },

  async delete(req, res, next) {
    try {
      const attachment = await attachmentRepository.findById(req.params.id);
      if (!attachment) return res.status(404).json({ error: 'Attachment not found.' });

      // Delete file from disk
      if (fs.existsSync(attachment.file_path)) {
        fs.unlinkSync(attachment.file_path);
      }

      await attachmentRepository.delete(req.params.id);
      res.json({ message: 'Attachment deleted.' });
    } catch (error) {
      next(error);
    }
  },

  async getByClaimId(req, res, next) {
    try {
      const attachments = await attachmentRepository.findByClaimId(req.params.claimId);
      res.json(attachments);
    } catch (error) {
      next(error);
    }
  },
};

module.exports = attachmentController;
