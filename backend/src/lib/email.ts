import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.office365.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendVerifyCode = async (email: string, code: string): Promise<boolean> => {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: email,
      subject: '清风博客 - 邮箱验证码',
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 40px; background: linear-gradient(135deg, #f8fafb, #eef2f5); border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #10b981; font-size: 28px; margin: 0;">清风博客</h1>
            <p style="color: #5a6a7a; font-size: 14px;">邮箱验证</p>
          </div>
          <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 24px rgba(0,0,0,0.06);">
            <p style="color: #1a2a3a; font-size: 16px; margin-bottom: 20px;">您好！</p>
            <p style="color: #5a6a7a; font-size: 14px; line-height: 1.8;">您正在进行邮箱验证，验证码如下：</p>
            <div style="background: linear-gradient(135deg, #10b981, #06b6d4); color: white; font-size: 32px; font-weight: bold; padding: 20px; border-radius: 8px; text-align: center; letter-spacing: 8px; margin: 30px 0;">
              ${code}
            </div>
            <p style="color: #8a9aaa; font-size: 12px;">验证码有效期为 10 分钟，请尽快完成验证。</p>
            <p style="color: #8a9aaa; font-size: 12px;">如果您没有进行此操作，请忽略此邮件。</p>
          </div>
          <div style="text-align: center; margin-top: 30px; color: #8a9aaa; font-size: 12px;">
            <p>© ${new Date().getFullYear()} 清风博客. All rights reserved.</p>
          </div>
        </div>
      `,
    });
    return true;
  } catch (error) {
    console.error('发送邮件失败:', error);
    return false;
  }
};

export const verifySmtpConfig = async (): Promise<boolean> => {
  try {
    await transporter.verify();
    console.log('SMTP 服务器已就绪');
    return true;
  } catch (error) {
    console.error('SMTP 配置错误:', error);
    return false;
  }
};
