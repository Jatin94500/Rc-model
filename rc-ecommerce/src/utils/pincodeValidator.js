const validatePincode = async (pincode) => {
  if (!pincode || !/^\d{6}$/.test(pincode)) {
    return { valid: false, message: 'Invalid pincode format' };
  }

  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
    const data = await response.json();
    
    if (data[0].Status === 'Success' && data[0].PostOffice) {
      const postOffice = data[0].PostOffice[0];
      return {
        valid: true,
        data: {
          pincode,
          city: postOffice.District,
          state: postOffice.State,
          area: postOffice.Name,
          division: postOffice.Division,
          region: postOffice.Region,
          deliveryStatus: postOffice.DeliveryStatus
        }
      };
    }
    
    return { valid: false, message: 'Pincode not found' };
  } catch (err) {
    return { valid: false, message: 'Unable to verify pincode' };
  }
};

const checkServiceability = (pincodeData) => {
  const nonServiceableStates = [];
  const codRestrictedPincodes = [];
  
  if (nonServiceableStates.includes(pincodeData.state)) {
    return { serviceable: false, message: 'Delivery not available in this region' };
  }
  
  if (codRestrictedPincodes.includes(pincodeData.pincode)) {
    return { serviceable: true, cod: false, message: 'COD not available for this pincode' };
  }
  
  return { serviceable: true, cod: true };
};

export { validatePincode, checkServiceability };
