# WhatsApp Business API Setup Guide

## 🚨 Current Issue: Account Not Registered (Error 133010)

Your WhatsApp Business API account is not properly registered in Facebook's Cloud API.

## 📋 Prerequisites

1. **Facebook Business Account**

   - You need a Facebook Business account (not personal)
   - Business verification completed

2. **Phone Number**

   - A real phone number you control
   - Can receive SMS/calls for verification
   - Preferably a business line

3. **Business Verification**
   - Your business must be verified by Facebook
   - Business documents ready

## 🔧 Step-by-Step Setup

### Step 1: Facebook App Creation

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Click "Create App" → "Business" → "Next"
3. Fill in your app details:
   - App Name: "Bina Dent WhatsApp"
   - App Contact Email: Your business email
   - Business Account: Select your verified business account

### Step 2: Add WhatsApp Product

1. In your app dashboard, click "Add Product"
2. Find "WhatsApp" and click "Set Up"
3. You'll be redirected to WhatsApp Business API setup

### Step 3: Configure WhatsApp Business API

1. **Business Profile Setup**

   - Business Name: "Bina Dent"
   - Business Description: Your dental practice description
   - Business Address: Your practice address
   - Business Website: Your website URL

2. **Phone Number Verification**

   - Click "Add phone number"
   - Enter your business phone number (e.g., 050-1234567)
   - Choose verification method (SMS or Call)
   - Enter the verification code received

3. **Message Templates** (Optional for now)
   - You can add message templates later
   - For testing, you can send free-form messages

### Step 4: Generate Access Token

1. Go to "WhatsApp" → "API Setup"
2. Click "Generate Token"
3. Select "Permanent" token
4. Copy the generated token (starts with "EAA...")

### Step 5: Update Your Application

1. **Environment Variables**
   Create a `.env` file in your backend:

   ```env
   WHATSAPP_API_KEY=your_generated_token_here
   WHATSAPP_BUSINESS_ACCOUNT_ID=your_account_id
   ```

2. **Update API URL**
   Replace the hardcoded account ID in your service:
   ```typescript
   private readonly apiUrl: string =
     `https://graph.facebook.com/v23.0/${process.env.WHATSAPP_BUSINESS_ACCOUNT_ID}/messages`;
   ```

## 🧪 Testing Your Setup

### Test 1: Connection Test

```typescript
// Add this to your controller
@Get('test-whatsapp-connection')
async testWhatsAppConnection() {
  const isConnected = await this.whatsappService.testConnection();
  return { connected: isConnected };
}
```

### Test 2: Send Test Message

```typescript
@Post('send-test-message')
async sendTestMessage(@Body() body: { phone: string }) {
  const result = await this.whatsappService.sendMessage(body.phone);
  return result;
}
```

### Test 3: Account Information

```typescript
@Get('whatsapp-account-info')
async getWhatsAppAccountInfo() {
  const info = await this.whatsappService.getAccountInfo();
  return info;
}
```

## 🔍 Troubleshooting

### Common Issues and Solutions

1. **"App not in production mode"**

   - Solution: Submit your app for review or add test users

2. **"Phone number not verified"**

   - Solution: Complete phone verification process

3. **"Business not verified"**

   - Solution: Complete business verification in Facebook Business Manager

4. **"Invalid access token"**

   - Solution: Generate a new permanent token

5. **"Rate limit exceeded"**
   - Solution: Wait and retry, or upgrade your plan

### Development vs Production

**For Development:**

- Add test phone numbers in WhatsApp settings
- Use development mode (limited to test numbers)
- No app review required

**For Production:**

- Submit app for Facebook review
- Complete business verification
- Add message templates for approval

## 📞 Support Resources

1. **Facebook Developer Documentation**

   - https://developers.facebook.com/docs/whatsapp

2. **WhatsApp Business API Documentation**

   - https://developers.facebook.com/docs/whatsapp/api

3. **Facebook Business Support**
   - https://business.facebook.com/support

## 🎯 Next Steps

1. Follow the setup guide above
2. Test with your own phone number first
3. Add proper error handling in your application
4. Implement message templates for production use
5. Set up webhooks for message delivery status

## ⚠️ Important Notes

- **Never share your access token publicly**
- **Use environment variables for sensitive data**
- **Test thoroughly before going to production**
- **Monitor your API usage and rate limits**
- **Keep your business information up to date**
