export class ConsoleMailService {
  async sendMail(params) {
    console.info(`MAIL -> ${params.to}: ${params.subject}\n${params.body}`);
  }
}
