#!/usr/bin/env python3
"""
Quick start test script for MedTag FastAPI integration
Tests all major endpoints and verifies blockchain connectivity
"""

import requests
import json
import time
from typing import Dict, Any

BASE_URL = "http://localhost:8000"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    BLUE = '\033[94m'
    YELLOW = '\033[93m'
    END = '\033[0m'

def print_test(name: str):
    print(f"\n{Colors.BLUE}▶ {name}{Colors.END}")

def print_success(msg: str):
    print(f"{Colors.GREEN}✓ {msg}{Colors.END}")

def print_error(msg: str):
    print(f"{Colors.RED}✗ {msg}{Colors.END}")

def print_info(msg: str):
    print(f"{Colors.YELLOW}ℹ {msg}{Colors.END}")

def test_health_check():
    """Test health check endpoint"""
    print_test("Testing Health Check")
    
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            data = response.json()
            print_success(f"Health check passed")
            print_info(f"Network: {data.get('network')}")
            print_info(f"Connected: {data.get('connected')}")
            return True
        else:
            print_error(f"Health check failed: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Connection error: {e}")
        return False

def test_verify_signal():
    """Test signal verification endpoint"""
    print_test("Testing Signal Verification")
    
    payload = {
        "phone_id": "TEST_DEVICE_001",
        "signal_hash": "0x1234567890abcdef1234567890abcdef12345678",
        "signal_data": "test_broadcast_metadata",
        "timestamp": int(time.time())
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/verify-signal",
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            print_success("Signal verified successfully")
            print_info(f"Status: {data.get('verification_status')}")
            print_info(f"Authentic: {data.get('is_authentic')}")
            print_info(f"On Blockchain: {data.get('on_blockchain')}")
            return True, data
        else:
            print_error(f"Verification failed: {response.status_code}")
            print_error(f"Response: {response.text}")
            return False, None
    except Exception as e:
        print_error(f"Error: {e}")
        return False, None

def test_check_signal(phone_id: str, signal_hash: str):
    """Test checking signal on blockchain"""
    print_test("Testing Signal Check on Blockchain")
    
    try:
        response = requests.get(
            f"{BASE_URL}/check-signal/{phone_id}/{signal_hash}",
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get("found"):
                print_success("Signal found on blockchain")
                print_info(f"Record: {json.dumps(data.get('record'), indent=2)}")
            else:
                print_info("Signal not yet on blockchain (may be pending)")
            return True
        else:
            print_error(f"Check failed: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Error: {e}")
        return False

def test_get_all_verifications():
    """Test getting all verifications"""
    print_test("Testing Get All Verifications")
    
    try:
        response = requests.get(
            f"{BASE_URL}/get-all-verifications",
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            count = data.get("count", 0)
            print_success(f"Retrieved {count} verifications from blockchain")
            
            if count > 0:
                print_info(f"Sample verification: {json.dumps(data['verifications'][0], indent=2)}")
            return True
        else:
            print_error(f"Fetch failed: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Error: {e}")
        return False

def test_contract_info():
    """Test contract info endpoint"""
    print_test("Testing Contract Info")
    
    try:
        response = requests.get(f"{BASE_URL}/contract-info")
        
        if response.status_code == 200:
            data = response.json()
            print_success("Contract info retrieved")
            print_info(f"Address: {data.get('address')}")
            print_info(f"Network: {data.get('network')}")
            print_info(f"Connected: {data.get('connected')}")
            return True
        else:
            print_error(f"Failed to get contract info: {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Error: {e}")
        return False

def run_integration_tests():
    """Run full integration test suite"""
    
    print(f"\n{Colors.BLUE}{'='*60}")
    print(f"MedTag FastAPI Integration Test Suite")
    print(f"{'='*60}{Colors.END}\n")
    
    print_info(f"Testing against: {BASE_URL}")
    print_info("Make sure FastAPI server is running: python main.py\n")
    
    results = {
        "health_check": False,
        "verify_signal": False,
        "check_signal": False,
        "get_verifications": False,
        "contract_info": False
    }
    
    # Test 1: Health Check
    results["health_check"] = test_health_check()
    
    if not results["health_check"]:
        print_error("\n❌ Cannot proceed - server is not responding")
        return results
    
    # Test 2: Contract Info
    results["contract_info"] = test_contract_info()
    
    # Test 3: Verify Signal
    success, verification_data = test_verify_signal()
    results["verify_signal"] = success
    
    # Wait a bit for blockchain processing
    if success:
        print_info("Waiting 2 seconds for blockchain processing...")
        time.sleep(2)
        
        # Test 4: Check Signal
        if verification_data:
            phone_id = verification_data.get("phone_id")
            signal_hash = verification_data.get("signal_hash")
            results["check_signal"] = test_check_signal(phone_id, signal_hash)
    
    # Test 5: Get All Verifications
    results["get_verifications"] = test_get_all_verifications()
    
    # Summary
    print(f"\n{Colors.BLUE}{'='*60}")
    print("Test Summary")
    print(f"{'='*60}{Colors.END}")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = f"{Colors.GREEN}✓ PASS{Colors.END}" if result else f"{Colors.RED}✗ FAIL{Colors.END}"
        print(f"{test_name}: {status}")
    
    print(f"\n{Colors.BLUE}Result: {passed}/{total} tests passed{Colors.END}")
    
    if passed == total:
        print(f"{Colors.GREEN}🎉 All tests passed! Integration is working correctly.{Colors.END}\n")
    else:
        print(f"{Colors.YELLOW}⚠️  Some tests failed. Check the output above for details.{Colors.END}\n")
    
    return results

if __name__ == "__main__":
    try:
        run_integration_tests()
    except KeyboardInterrupt:
        print(f"\n{Colors.YELLOW}Test interrupted by user{Colors.END}")
