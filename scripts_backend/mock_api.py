import csv
import json
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse, parse_qs
import os
import re

def slugify(text):
    if not text:
        return ""
    # Lowercase and replace & with and
    text = text.lower().replace('&', 'and')
    # Replace non-alphanumeric with hyphen
    text = re.sub(r'[^a-z0-9]+', '-', text)
    # Strip leading/trailing hyphens
    return text.strip('-')

print("Loading CSV...")
banks = {} # name -> {id, slug}
states = {} # name -> {id, iso, slug}
districts = {} # (state_id, name) -> {id, slug}

branches = []
ifsc_map = {}

bank_counter = 1
state_counter = 1
district_counter = 1

csv_path = os.path.join(os.path.dirname(__file__), '..', 'IFSC.csv')

with open(csv_path, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        bank_name = row.get('BANK')
        state_name = row.get('STATE')
        dist_name = row.get('DISTRICT')
        
        if not bank_name: continue
        
        if bank_name not in banks:
            banks[bank_name] = {'id': bank_counter, 'slug': slugify(bank_name)}
            bank_counter += 1
        bank_id = banks[bank_name]['id']
        bank_slug = banks[bank_name]['slug']
        
        if state_name not in states:
            states[state_name] = {'id': state_counter, 'iso3166': row.get('ISO3166', ''), 'slug': slugify(state_name)}
            state_counter += 1
        state_id = states[state_name]['id']
        state_slug = states[state_name]['slug']
        
        dist_key = (state_id, dist_name)
        if dist_key not in districts:
            districts[dist_key] = {'id': district_counter, 'slug': slugify(dist_name)}
            district_counter += 1
        dist_id = districts[dist_key]['id']
        dist_slug = districts[dist_key]['slug']
        
        branch = {
            'ifsc': row.get('IFSC'),
            'bank_id': bank_id,
            'bank_slug': bank_slug,
            'state_id': state_id,
            'state_slug': state_slug,
            'district_id': dist_id,
            'district_slug': dist_slug,
            'branch_name': row.get('BRANCH'),
            'centre': row.get('CENTRE'),
            'city': row.get('CITY'),
            'address': row.get('ADDRESS'),
            'contact': row.get('CONTACT'),
            'imps': str(row.get('IMPS')).lower() == 'true',
            'rtgs': str(row.get('RTGS')).lower() == 'true',
            'neft': str(row.get('NEFT')).lower() == 'true',
            'upi': str(row.get('UPI')).lower() == 'true',
            'micr': row.get('MICR'),
            'swift': row.get('SWIFT')
        }
        branches.append(branch)
        
        ifsc_map[branch['ifsc']] = {
            **branch,
            'bank_name': bank_name,
            'state_name': state_name,
            'district_name': dist_name
        }

print(f"Loaded {len(branches)} branches.")

class APIHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)
        
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.end_headers()
        
        if path == '/banks':
            q = qs.get('q', [''])[0].lower()
            res = [{'id': v['id'], 'name': k, 'slug': v['slug']} for k, v in banks.items() if not q or q in k.lower()]
            res.sort(key=lambda x: (x['name'] is None, x['name']))
            self.wfile.write(json.dumps(res).encode())
            
        elif path == '/states':
            bank_id = int(qs.get('bank_id', [0])[0])
            bank_slug = qs.get('bank_slug', [''])[0]
            
            valid_state_ids = set()
            for b in branches:
                if (bank_id and b['bank_id'] == bank_id) or (bank_slug and b['bank_slug'] == bank_slug):
                    valid_state_ids.add(b['state_id'])
                    
            res = [{'id': v['id'], 'name': k, 'iso3166': v['iso3166'], 'slug': v['slug']} for k, v in states.items() if v['id'] in valid_state_ids]
            res.sort(key=lambda x: (x['name'] is None, x['name']))
            self.wfile.write(json.dumps(res).encode())
            
        elif path == '/districts':
            bank_id = int(qs.get('bank_id', [0])[0])
            state_id = int(qs.get('state_id', [0])[0])
            bank_slug = qs.get('bank_slug', [''])[0]
            state_slug = qs.get('state_slug', [''])[0]
            
            valid_dist_ids = set()
            for b in branches:
                match_id = bank_id and state_id and b['bank_id'] == bank_id and b['state_id'] == state_id
                match_slug = bank_slug and state_slug and b['bank_slug'] == bank_slug and b['state_slug'] == state_slug
                if match_id or match_slug:
                    valid_dist_ids.add(b['district_id'])
                    
            res = [{'id': v['id'], 'name': k[1], 'slug': v['slug']} for k, v in districts.items() if v['id'] in valid_dist_ids]
            res.sort(key=lambda x: (x['name'] is None, x['name']))
            self.wfile.write(json.dumps(res).encode())
            
        elif path == '/branches':
            bank_id = int(qs.get('bank_id', [0])[0])
            state_id = int(qs.get('state_id', [0])[0])
            dist_id = int(qs.get('district_id', [0])[0])
            bank_slug = qs.get('bank_slug', [''])[0]
            state_slug = qs.get('state_slug', [''])[0]
            district_slug = qs.get('district_slug', [''])[0]
            
            res = []
            for b in branches:
                match_id = bank_id and state_id and dist_id and b['bank_id'] == bank_id and b['state_id'] == state_id and b['district_id'] == dist_id
                match_slug = bank_slug and state_slug and district_slug and b['bank_slug'] == bank_slug and b['state_slug'] == state_slug and b['district_slug'] == district_slug
                if match_id or match_slug:
                    res.append(b)
                    
            res.sort(key=lambda x: (x['branch_name'] is None, x['branch_name']))
            self.wfile.write(json.dumps(res).encode())
            
        elif path == '/ifsc':
            ifsc_code = qs.get('ifsc_code', [''])
            if not ifsc_code[0]:
                self.wfile.write(json.dumps({'error': 'Please provide ifsc_code parameter'}).encode())
            else:
                res = ifsc_map.get(ifsc_code[0].upper(), {})
                self.wfile.write(json.dumps(res).encode())
        else:
            self.wfile.write(json.dumps({
                'message': 'Mock API Server is running',
                'endpoints': ['/banks', '/states', '/districts', '/branches', '/ifsc']
            }).encode())

if __name__ == '__main__':
    server = HTTPServer(('0.0.0.0', 8000), APIHandler)
    print("Mock API Server running on port 8000...")
    server.serve_forever()
