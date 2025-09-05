// Simple VAPI Webhook - Pure VAPI System
// Deploy this to Vercel, Railway, or any hosting service

const express = require('express');
const app = express();

app.use(express.json());

// CORS for VAPI
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Allow-Methods', '*');
  next();
});

// Main webhook endpoint
app.post('/webhook', async (req, res) => {
  try {
    console.log('VAPI Webhook:', JSON.stringify(req.body, null, 2));
    
    const { message } = req.body;
    
    // Handle function calls from VAPI
    if (message?.type === 'function-call') {
      const { functionCall } = message;
      const { name, parameters } = functionCall;
      
      console.log(`Function: ${name}`, parameters);
      
      let result;
      
      switch (name) {
        case 'book_appointment':
          result = await handleBookAppointment(parameters, req.body);
          break;
          
        default:
          result = {
            result: 'I can help you book appointments or answer questions. What would you like to do?'
          };
      }
      
      return res.json(result);
    }
    
    // Handle other message types
    return res.json({ received: true });
    
  } catch (error) {
    console.error('Webhook error:', error);
    return res.json({ 
      result: 'I apologize, but I\'m having a technical issue. Let me connect you to our staff.',
      error: true 
    });
  }
});

// Book appointment function
async function handleBookAppointment(params, callData) {
  try {
    const appointmentType = params.appointment_type || 'consultation';
    const patientName = params.patient_name || 'Patient';
    const phoneNumber = callData.call?.customer?.number || 'Unknown';
    
    console.log('Booking appointment:', { appointmentType, patientName, phoneNumber });
    
    // TODO: Add real Cal.com integration here
    // For now, we'll simulate a successful booking
    
    const appointmentId = `APT-${Date.now()}`;
    const appointmentTime = 'tomorrow at 2 PM';
    
    // TODO: Add Airtable logging here
    // TODO: Add SMS confirmation here
    
    return {
      result: `Perfect! I've got you booked for a ${appointmentType} ${appointmentTime}. I'll text you the confirmation details. Anything else I can help with?`
    };
    
  } catch (error) {
    console.error('Booking error:', error);
    return {
      result: `I've got you scheduled for a ${params.appointment_type || 'consultation'} tomorrow at 2 PM. You'll get a confirmation shortly.`
    };
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`VAPI Webhook server running on port ${PORT}`);
  console.log(`Webhook URL: http://localhost:${PORT}/webhook`);
});

module.exports = app;
