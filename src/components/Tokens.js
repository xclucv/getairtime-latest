import React, { useState } from "react";
import { Modal, Button, Form, Table, Alert, ProgressBar} from "react-bootstrap";
import { Text } from "react-bootstrap-text";
import { ArrowRightSquare, Check2Square } from "react-bootstrap-icons";
import { useDispatch } from "react-redux";
import { newTransaction, checkTransactionStatus, buyAgainTransaction} from "../actions/airtimetokens";

const Tokens = ({show, onHide, onClose}) => {

  const dispatch = useDispatch();
  const[ numToPay, setNumToPay] = useState('');
  const[ amount, setAmount] = useState('');
  const[ errAmountMsg, setErrAmoutMsg] = useState('');
  const[ errMeterNumMsg, setErrMeterNumMsg] = useState('');
  const[ errPhonePayMsg, setErrPhonePayMsg] = useState('');
  const[ classErrNameAmt, setClassErrNameAmt] = useState('');
  const[ classErrNamePay, setClassErrNamePay] = useState('');
  const[ classErrMeterNum, setClassErrMeterNum] = useState('');
  const[ meterNum, setMeterNum] = useState('');
  const[ loading, setLoading] = useState(false);

  const doClose = () => {
    //console.log("closing")
    setLoading(false); 
    //setMeterNum('')
   //setNumToPay('')
    //setAmount('')
    setClassErrMeterNum("")
    setErrMeterNumMsg("")
    setClassErrNameAmt("")
    setErrAmoutMsg("")
    setClassErrNamePay("")
    setErrPhonePayMsg("")
  }

  function validate_phone(phone) {
    var num = parseInt(phone);
    if(isNaN(num)) {
      return false;
    }
    if(phone.length !== 10) {
      return false;
    }
    return true;
  }
  function validate_meter_num(meter_num) {
    var num = parseInt(meter_num);
    if(isNaN(num)) {
      return false;
    }
    if(meter_num.length !== 11) {
      return false;
    }
    return true;
  }
  function check_amount(amount) {
    var num = parseInt(amount);
    if(isNaN(num)) {
      return false;
    }
    if(num >= 50 && num < 10000) {
      return true;
    } else {
      return false;
    }

  }
  let  prev_data = JSON.parse(localStorage.getItem('tokens_tx_data'));
  function process_response(reply) {
    reply.then(data => {     
       if(data.respCode == 200) { 
          localStorage.setItem('tokens_tx_id',data.id)
          var status_type = 1; //wait 3 seconds on server
          dispatch(checkTransactionStatus(data.id,status_type))
          .then(reply => {
                //console.log(reply)
                localStorage.setItem('tokens_tx_data',reply.tx_data)
                setLoading(false)

            })

      }
      else {

      }
      
     
  })
  }
  const buy_again = () => {
    setLoading(true);
    let resp = dispatch(buyAgainTransaction(localStorage.getItem('tokens_tx_id')))
    
    process_response(resp)

  }

  const postData = () => {

    if(check_amount(amount) === false) {
      setErrAmoutMsg("Enter amount greater than 50 but less than 10000");
      setClassErrNameAmt("is-invalid")
      return
    } else {
      setClassErrNameAmt("")
      setErrAmoutMsg("");
    }
    if(validate_phone(numToPay) === false) {
       setClassErrNamePay("is-invalid")
       setErrPhonePayMsg("Enter a valid phone number eg 0722123456")
       return
    } else {
      setClassErrNamePay("")
      setErrPhonePayMsg("")

    }
    if(validate_meter_num(meterNum) === false) {
      setClassErrMeterNum("is-invalid")
      setErrMeterNumMsg("Enter a valid meter number  eg 1234 5678 901")
      return
   } else {
      setClassErrMeterNum("")
      setErrMeterNumMsg("")

  }
    setLoading(true);
    let resp = dispatch(newTransaction('tokens',{
      "amount": amount,
      "num_pay": numToPay,
      "meter_num": meterNum
    }));
    
    process_response(resp)
       
  }
    
    return (
      <>
        
        <Modal show={show} onHide={onHide} onExited={doClose} backdrop="static" keyboard={false} size="lg">
          <Modal.Header closeButton>
            <Modal.Title className="info-head">Buy prepaid KPLC tokens </Modal.Title>
          </Modal.Header>
          <Modal.Body>
          <Form>
          <Form.Group className="mb-3" controlId="formBasicEmail">
                <Form.Label>Meter Number</Form.Label>
                <Form.Control className={classErrMeterNum} value={meterNum} onChange={e => setMeterNum(e.target.value)} type="number" placeholder="eg 12345678901" />
                <div className="invalid-feedback">{errMeterNumMsg}</div>
            </Form.Group>
            <Form.Group className="mb-3" controlId="formBasicEmail">
                <Form.Label>Number to pay for Airtime using Mpesa</Form.Label>
                <Form.Control className={classErrNamePay} value={numToPay} onChange={e => setNumToPay(e.target.value)} type="number" placeholder="eg 0712345678" />
                <div className="invalid-feedback">{errPhonePayMsg}</div>
            </Form.Group>
            <Form.Group className="mb-3" controlId="formBasicEmail">
                <Form.Label>Enter Amount</Form.Label>
                <Form.Control className={classErrNameAmt} value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="eg 1000" />
                <div className="invalid-feedback">{errAmountMsg}</div>
                <Form.Text className="text-muted">
                   Click Next below then enter Mpesa PIN when prompted
                </Form.Text>
            </Form.Group>
            { loading ? 
            <Alert key={"primary"} show={loading} variant={"primary"}>Please enter your MPESA PIN when prompted
            <ProgressBar animated variant="success" now={100} />
            </Alert> 
            :
            <Button variant="round-1"  className="cta-btn" onClick={postData} type="button">
              Next{' '}<ArrowRightSquare />
          </Button>
          }
           
            </Form>
          </Modal.Body>
          <Modal.Footer>
            <Text>Your most recent purchase</Text>
            <Table striped bordered hover>
                <thead>
                    <th>Date</th>
                    <th>Paying #</th>
                    <th>Meter No.</th>
                    <th>Token</th>
                    <th>Units</th>
                    <th>Amount</th>
                    
                    <th>#</th>
                </thead>
            <tbody>
             {
               prev_data ?     
                <tr>
                <td>{prev_data.tx_date}</td>
                <td>{prev_data.num_pay}</td>
                <td>{prev_data.meter_num}</td>
                <td>{prev_data.token}</td>
                <td>{prev_data.units}</td>
                <td>{prev_data.amount}</td>
                <td><Button variant="round-1" onClick={buy_again} className="cta-btn" >Buy again</Button></td>
                </tr>
                :
                <tr></tr>
             }
            </tbody>
            </Table>
          </Modal.Footer>
        </Modal>
      </>
    );
  }

  export default Tokens;