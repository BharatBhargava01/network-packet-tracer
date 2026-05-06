from scapy.all import sniff, conf, TCP, IP
import sys

def process_packet(packet):
    if packet.haslayer(TCP) and packet.haslayer(IP):
        # Filter for port 5000 (our Node server)
        if packet[TCP].sport == 5000 or packet[TCP].dport == 5000:
            print(f"[{packet[IP].src}:{packet[TCP].sport}] -> [{packet[IP].dst}:{packet[TCP].dport}] | Length: {len(packet)} bytes")

print("Starting packet sniffer on port 5000...")

try:
    # Use BPF filter if supported (Npcap), otherwise manual filtering inside process_packet
    sniff(prn=process_packet, store=False, filter="tcp port 5000")
except RuntimeError as e:
    if "winpcap is not installed" in str(e).lower():
        print("ERROR: Npcap or WinPcap is required to sniff packets on Windows.")
        print("Please download and install Npcap from https://npcap.com/")
        print("Alternatively, run this script as Administrator to use native L3 sockets:")
        print("  sniff(prn=process_packet, store=False, L2socket=conf.L3socket)")
    else:
        raise
except PermissionError:
    print("ERROR: You need to run this script as Administrator to sniff packets without Npcap.")
except OSError as e:
    if "usable as administrator" in str(e).lower():
        print("ERROR: You need to run this script as Administrator to use native L3 sockets without Npcap.")
    else:
        raise
