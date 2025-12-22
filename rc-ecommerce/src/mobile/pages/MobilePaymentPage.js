import React, {
    useState,
    useEffect
} from 'react';
import {
    Link,
    useNavigate,
    useLocation
} from 'react-router-dom';
import {
    useCart
} from '../../user/context/CartContext';
import {
    useAuth
} from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import api from '../../utils/api';
import toast from '../../utils/toast';

const MobilePaymentPage = () => {
    const {
        cartItems,
        getCartTotal,
        clearCart
    } = useCart();
    const {
        user
    } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const {
        shippingData,
        coupon
    } = location.state || {};

    const [paymentMethods, setPaymentMethods] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('');
    const [loading, setLoading] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [orderSubmitted, setOrderSubmitted] = useState(false);

    const subtotal = getCartTotal();
    const shipping = subtotal > 999 ? 0 : 99;
    const discount = (coupon && coupon.discount) || 0;
    const total = subtotal + shipping - discount;

    useEffect(() => {
        fetchPaymentMethods();
    }, []);

    const fetchPaymentMethods = async () => {
        setPaymentMethods([{
                id: 'online',
                name: 'Razorpay (Online Payment)',
                type: 'online',
                icon: 'fas fa-credit-card'
            },
            {
                id: 'cod',
                name: 'Cash on Delivery (COD)',
                type: 'cod',
                icon: 'fas fa-money-bill-wave'
            }
        ]);
        setPaymentMethod('online');
    };

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async () => {
        const res = await loadRazorpay();
        if (!res) {
            toast.error('Payment gateway failed to load');
            return false;
        }

        try {
            const token = await user.getIdToken();
            const roundedAmount = Math.round(total);
            console.log('Creating payment order for amount:', roundedAmount);
            const paymentRes = await api.post('/payment/create-order', {
                amount: roundedAmount
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            console.log('Payment order response:', paymentRes.data);

            const orderData = paymentRes.data.data || paymentRes.data;
            if (!orderData || !orderData.id) {
                toast.error('Failed to create payment order');
                return false;
            }

            return new Promise((resolve, reject) => {
                const options = {
                    key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_Rn2zVHuPW7GyVr',
                    amount: orderData.amount,
                    currency: 'INR',
                    name: 'Wing Hobbies',
                    description: 'RC Parts Order',
                    order_id: orderData.id,
                    handler: async function(response) {
                        console.log('Payment successful, verifying...', response);
                        try {
                            const verifyRes = await api.post('/payment/verify', response, {
                                headers: {
                                    Authorization: `Bearer ${token}`
                                }
                            });
                            console.log('Verification response:', verifyRes.data);
                            const verified = verifyRes.data.success || (verifyRes.data.data && verifyRes.data.data.verified) || verifyRes.data.verified;
                            if (verified) {
                                toast.success('Payment verified!');
                                resolve(response);
                            } else {
                                toast.error('Payment verification failed');
                                resolve(null);
                            }
                        } catch (err) {
                            console.error('Verification error:', err);
                            toast.error('Payment verification failed');
                            resolve(null);
                        }
                    },
                    modal: {
                        ondismiss: function() {
                            console.log('Payment modal dismissed');
                            toast.error('Payment cancelled');
                            resolve(null);
                        }
                    },
                    prefill: {
                        name: shippingData.name,
                        email: shippingData.email,
                        contact: shippingData.phone
                    },
                    theme: {
                        color: '#ffc107'
                    }
                };

                console.log('Opening Razorpay with options:', {
                    ...options,
                    key: 'HIDDEN'
                });
                if (!window.Razorpay) {
                    toast.error('Razorpay not loaded');
                    resolve(null);
                    return;
                }
                const paymentObject = new window.Razorpay(options);
                paymentObject.on('payment.failed', function(response) {
                    console.error('Payment failed:', response.error);
                    toast.error(response.error.description);
                    resolve(null);
                });
                paymentObject.open();
            });
        } catch (err) {
            console.error('Payment error:', err);
            toast.error((err.response && err.response.data && err.response.data.message) || 'Payment failed');
            return null;
        }
    };

    const handlePlaceOrder = async () => {
        if (!shippingData) {
            toast.error('Shipping details missing');
            navigate('/checkout');
            return;
        }

        if (orderSubmitted) {
            toast.error('Order already submitted');
            return;
        }

        setLoading(true);
        setOrderSubmitted(true);
        try {
            let paymentData = {
                method: paymentMethod
            };

            const onlinePaymentTypes = ['card', 'upi', 'netbanking', 'wallet', 'emi', 'online'];
            if (onlinePaymentTypes.includes(paymentMethod)) {
                const paymentResponse = await handlePayment();
                if (!paymentResponse) {
                    setLoading(false);
                    return;
                }
                paymentData = {
                    method: paymentMethod,
                    razorpayOrderId: paymentResponse.razorpay_order_id,
                    razorpayPaymentId: paymentResponse.razorpay_payment_id,
                    razorpaySignature: paymentResponse.razorpay_signature
                };
            }

            const token = await user.getIdToken();
            const orderData = {
                items: cartItems.map(item => ({
                    product: item.productId || item.id || item._id,
                    name: item.name,
                    image: item.image,
                    price: item.price,
                    quantity: item.quantity
                })),
                shipping: shippingData,
                payment: paymentData,
                summary: {
                    subtotal,
                    shipping,
                    discount,
                    total
                },
                coupon: coupon || null
            };

            const API_URL = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_API_URL;
            const res = await fetch(`${API_URL}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderData)
            });
            const data = await res.json();

            console.log('Order response:', data);
            console.log('Order data sent:', orderData);

            if (data.success) {
                await clearCart(true);
                toast.success('Order placed successfully!');
                navigate(`/order-success/${data.data.id}`);
            } else {
                setOrderSubmitted(false);
                console.error('Order failed:', data.message);

                // Handle inventory errors specifically
                if (data.type === 'INVENTORY_ERROR') {
                    toast.error(data.message, {
                        duration: 6000
                    });
                    setTimeout(() => {
                        navigate('/cart');
                    }, 2000);
                } else {
                    toast.error(data.message || 'Failed to place order');
                }
            }
        } catch (err) {
            setOrderSubmitted(false);
            toast.error((err.response && err.response.data && err.response.data.message) || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    if (!shippingData) {
        navigate('/checkout');
        return null;
    }

    return ( <
        div style = {
            {
                paddingBottom: '150px'
            }
        } >
        <
        MobileHeader title = "Payment"
        onMenuClick = {
            () => setSidebarOpen(true)
        }
        isHomePage / >

        {
            sidebarOpen && ( <
                >
                <
                div className = "position-fixed top-0 start-0 w-100 h-100 bg-dark"
                style = {
                    {
                        opacity: 0.5,
                        zIndex: 1040
                    }
                }
                onClick = {
                    () => setSidebarOpen(false)
                } > < /div> <
                div className = "position-fixed top-0 start-0 h-100 bg-white shadow-lg"
                style = {
                    {
                        width: '280px',
                        zIndex: 1050,
                        overflowY: 'auto'
                    }
                } >
                <
                div className = "p-3 d-flex justify-content-between align-items-center"
                style = {
                    {
                        background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'
                    }
                } >
                <
                h6 className = "fw-bold mb-0 text-dark" > < i className = "fas fa-bars me-2" > < /i>Menu</h6 >
                <
                button className = "btn btn-sm btn-dark rounded-circle"
                onClick = {
                    () => setSidebarOpen(false)
                }
                style = {
                    {
                        width: '36px',
                        height: '36px'
                    }
                } >
                <
                i className = "fas fa-times" > < /i> < /
                button > <
                /div> <
                div className = "p-2" >
                <
                Link to = "/"
                className = "d-block text-decoration-none text-dark p-2 rounded"
                onClick = {
                    () => setSidebarOpen(false)
                } >
                <
                i className = "fas fa-home text-warning me-3" > < /i>Home < /
                Link > <
                Link to = "/products"
                className = "d-block text-decoration-none text-dark p-2 rounded"
                onClick = {
                    () => setSidebarOpen(false)
                } >
                <
                i className = "fas fa-shopping-bag text-warning me-3" > < /i>Products < /
                Link > <
                Link to = "/cart"
                className = "d-block text-decoration-none text-dark p-2 rounded"
                onClick = {
                    () => setSidebarOpen(false)
                } >
                <
                i className = "fas fa-shopping-cart text-warning me-3" > < /i>Cart < /
                Link > <
                Link to = "/profile"
                className = "d-block text-decoration-none text-dark p-2 rounded"
                onClick = {
                    () => setSidebarOpen(false)
                } >
                <
                i className = "fas fa-user text-warning me-3" > < /i>Account < /
                Link > <
                /div> < /
                div > <
                />
            )
        }

        <
        div className = "p-3" > {
            /* Delivery Address */
        } <
        div className = "card mb-3" >
        <
        div className = "card-body" >
        <
        div className = "d-flex justify-content-between align-items-start mb-2" >
        <
        h6 className = "fw-bold mb-0" >
        <
        i className = "fas fa-map-marker-alt text-warning me-2" > < /i>
        Delivery Address <
        /h6> <
        button className = "btn btn-sm btn-outline-warning"
        onClick = {
            () => navigate('/checkout')
        } >
        Change <
        /button> < /
        div > <
        p className = "mb-1 fw-bold" > {
            shippingData.name
        } < /p> <
        p className = "mb-1 text-muted small" > {
            shippingData.address
        } < /p> <
        p className = "mb-1 text-muted small" > {
            shippingData.city
        }, {
            shippingData.state
        } - {
            shippingData.pincode
        } < /p> <
        p className = "mb-0 text-muted small" >
        <
        i className = "fas fa-phone me-1" > < /i>{shippingData.phone} < /
        p > <
        /div> < /
        div >

        {
            /* Order Summary */
        } <
        div className = "card mb-3" >
        <
        div className = "card-body" >
        <
        h6 className = "fw-bold mb-3" >
        <
        i className = "fas fa-receipt text-warning me-2" > < /i>
        Order Summary <
        /h6> <
        div className = "d-flex justify-content-between mb-2" >
        <
        span > Items({
            cartItems.length
        }) < /span> <
        span > ₹{
            subtotal.toLocaleString()
        } < /span> < /
        div > <
        div className = "d-flex justify-content-between mb-2" >
        <
        span > Delivery < /span> <
        span className = {
            shipping === 0 ? 'text-success fw-bold' : ''
        } > {
            shipping === 0 ? 'FREE' : `₹${shipping}`
        } <
        /span> < /
        div > {
            discount > 0 && ( <
                div className = "d-flex justify-content-between mb-2 text-success" >
                <
                span > Discount < /span> <
                span > -₹{
                    discount.toLocaleString()
                } < /span> < /
                div >
            )
        } <
        hr / >
        <
        div className = "d-flex justify-content-between" >
        <
        h6 className = "fw-bold mb-0" > Total Amount < /h6> <
        h6 className = "fw-bold text-warning mb-0" > ₹{
            total.toLocaleString()
        } < /h6> < /
        div > <
        /div> < /
        div >

        {
            /* Payment Methods */
        } <
        div className = "card mb-3" >
        <
        div className = "card-body" >
        <
        h6 className = "fw-bold mb-3" >
        <
        i className = "fas fa-credit-card text-warning me-2" > < /i>
        Select Payment Method <
        /h6>

        {
            paymentMethods.length === 0 ? ( <
                div className = "text-center py-3" >
                <
                i className = "fas fa-spinner fa-spin text-warning fs-4" > < /i> <
                p className = "text-muted mt-2 mb-0" > Loading payment methods... < /p> < /
                div >
            ) : (
                paymentMethods.map((method) => ( <
                    div key = {
                        method.id
                    }
                    className = {
                        `card mb-2 ${paymentMethod === method.type ? 'border-warning border-2' : ''}`
                    }
                    onClick = {
                        () => setPaymentMethod(method.type)
                    }
                    style = {
                        {
                            cursor: 'pointer'
                        }
                    } >
                    <
                    div className = "card-body p-3" >
                    <
                    div className = "d-flex align-items-center" >
                    <
                    div className = "form-check" >
                    <
                    input className = "form-check-input"
                    type = "radio"
                    name = "payment"
                    checked = {
                        paymentMethod === method.type
                    }
                    onChange = {
                        () => setPaymentMethod(method.type)
                    }
                    /> < /
                    div > <
                    div className = "ms-3 flex-grow-1" >
                    <
                    div className = "d-flex align-items-center" >
                    <
                    i className = {
                        `${method.icon} fs-4 me-3`
                    } > < /i> <
                    div >
                    <
                    h6 className = "mb-0" > {
                        method.name
                    } < /h6> < /
                    div > <
                    /div> < /
                    div > {
                        paymentMethod === method.type && ( <
                            i className = "fas fa-check-circle text-warning fs-5" > < /i>
                        )
                    } <
                    /div> < /
                    div > <
                    /div>
                ))
            )
        } <
        /div> < /
        div >

        {
            /* Security Info */
        } <
        div className = "alert alert-info" >
        <
        i className = "fas fa-shield-alt me-2" > < /i> <
        small > Your payment information is secure and encrypted < /small> < /
        div > <
        /div>

        {
            /* Fixed Bottom Button */
        } <
        div className = "position-fixed bottom-0 start-0 end-0 bg-white shadow-lg"
        style = {
            {
                zIndex: 1025,
                paddingBottom: '80px'
            }
        } >
        <
        div className = "p-3" >
        <
        button className = "btn w-100 fw-bold py-3 text-dark shadow-sm"
        style = {
            {
                backgroundColor: '#ffc107'
            }
        }
        onClick = {
            handlePlaceOrder
        }
        disabled = {
            loading
        } > {
            loading ? ( <
                >
                <
                i className = "fas fa-spinner fa-spin me-2" > < /i>Processing...</ >
            ) : ( <
                >
                <
                i className = "fas fa-check-circle me-2" > < /i>Place Order - ₹{total.toLocaleString()}</ >
            )
        } <
        /button> < /
        div > <
        /div> < /
        div >
    );
};

export default MobilePaymentPage;