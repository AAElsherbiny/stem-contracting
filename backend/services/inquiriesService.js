const inquiriesRepository = require('../repositories/inquiriesRepository');
const inquiryValidation = require('./inquiryValidation');
const { sendInquiryNotification, isConfigured } = require('../utils/mailer');
const logger = require('../utils/logger');

function createInquiriesService(dependencies = {}) {
  const repository = dependencies.repository || inquiriesRepository;
  const validation = dependencies.validation || inquiryValidation;
  const mailer = dependencies.mailer || { sendInquiryNotification, isConfigured };
  const serviceLogger = dependencies.logger || logger;

  async function submit(input) {
    const data = validation.normalize(input);
    const errors = await validation.validate(data);
    if (Object.keys(errors).length) return { errors };

    const inquiry = await repository.create(data);
    // Persistence is the primary operation; notification delivery is best effort.
    if (mailer.isConfigured()) {
      mailer.sendInquiryNotification(inquiry).catch((error) =>
        serviceLogger.error('Inquiry notification delivery failed', { error: error.message })
      );
    }
    return { inquiry };
  }

  return { submit };
}

module.exports = { ...createInquiriesService(), createInquiriesService };
