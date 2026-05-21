import React, { useState } from 'react';
import Web3 from 'web3';
import Header from '../../components/header';
import Footer from '../../components/footer';
import './index.css';

function Wallet() {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [sendTo, setSendTo] = useState('');
  const [amount, setAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) {
      setError('MetaMask not found. Please install the extension.');
      return;
    }
    try {
      setError('');
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const web3 = new Web3(window.ethereum);
      const bal = await web3.eth.getBalance(accounts[0]);
      setAccount(accounts[0]);
      setBalance(parseFloat(web3.utils.fromWei(bal, 'ether')).toFixed(6));
    } catch (err) {
      setError(err.message);
    }
  };

  const refreshBalance = async () => {
    if (!account) return;
    const web3 = new Web3(window.ethereum);
    const bal = await web3.eth.getBalance(account);
    setBalance(parseFloat(web3.utils.fromWei(bal, 'ether')).toFixed(6));
  };

  const sendETH = async () => {
    if (!account || !sendTo || !amount) return;
    setLoading(true);
    setError('');
    setTxHash('');
    try {
      const web3 = new Web3(window.ethereum);
      const tx = await web3.eth.sendTransaction({
        from: account,
        to: sendTo,
        value: web3.utils.toWei(amount, 'ether'),
      });
      setTxHash(tx.transactionHash);
      setSendTo('');
      setAmount('');
      await refreshBalance();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(account);
  };

  return (
    <div>
      <div className="header_section">
        <Header />
      </div>

      <div className="wallet_section layout_padding">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8">
              <h2 className="wallet_title">
                ETH <span style={{ color: '#02a763' }}>Wallet</span>
              </h2>

              {!account ? (
                <div className="wallet_card text-center">
                  <p className="wallet_desc">Connect your MetaMask wallet to get started</p>
                  <button className="wallet_btn" onClick={connectWallet}>
                    Connect MetaMask
                  </button>
                </div>
              ) : (
                <>
                  <div className="wallet_card">
                    <h5 className="wallet_label">Your Address</h5>
                    <div className="wallet_address_row">
                      <span className="wallet_address">{account}</span>
                      <button className="copy_btn" onClick={copyAddress}>Copy</button>
                    </div>
                    <h5 className="wallet_label" style={{ marginTop: '20px' }}>Balance</h5>
                    <div className="wallet_balance">
                      {balance} <span className="eth_label">ETH</span>
                    </div>
                    <button className="refresh_btn" onClick={refreshBalance}>Refresh</button>
                  </div>

                  <div className="wallet_card" style={{ marginTop: '20px' }}>
                    <h5 className="wallet_label">Send ETH</h5>
                    <input
                      className="wallet_input"
                      placeholder="Recipient address (0x...)"
                      value={sendTo}
                      onChange={(e) => setSendTo(e.target.value)}
                    />
                    <input
                      className="wallet_input"
                      placeholder="Amount in ETH"
                      type="number"
                      min="0"
                      step="0.0001"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                    <button
                      className="wallet_btn"
                      onClick={sendETH}
                      disabled={loading || !sendTo || !amount}
                    >
                      {loading ? 'Sending...' : 'Send ETH'}
                    </button>
                  </div>
                </>
              )}

              {txHash && (
                <div className="wallet_success">
                  Transaction sent!{' '}
                  <a
                    href={`https://etherscan.io/tx/${txHash}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View on Etherscan
                  </a>
                </div>
              )}

              {error && <div className="wallet_error">{error}</div>}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Wallet;
