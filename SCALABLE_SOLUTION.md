# Scalable Code Execution Solution

## Problem
The original approach hardcoded method signatures for specific problems (Two Sum, Valid Parentheses), which doesn't scale to 1000s of different LeetCode problems with varying:
- Return types (int, bool, vector, string, etc.)
- Parameter types and counts
- Method names

## Solution: Signature-Based Dynamic Wrapper Generation

### Core Concept
Instead of hardcoding wrappers for each problem type, we:
1. **Extract the method signature** from the code template
2. **Generate wrapper code dynamically** based on the signature
3. **Use JSON for universal input/output** serialization

### How It Works

#### Step 1: Extract Method Signature
```typescript
extractMethodSignature(code: string, language: Language) {
    // Returns: { methodName, returnType, parameters[] }
}
```

For each language, we parse the template to extract:
- **Python**: `def twoSum(self, nums: List[int], target: int) -> List[int]:`
- **Java**: `public int[] twoSum(int[] nums, int target)`
- **C++**: `vector<int> twoSum(vector<int>& nums, int target)`

#### Step 2: Generate Language-Specific Wrapper

**Python** - Uses dictionary unpacking:
```python
# Parse JSON input
input_data = json.loads('''{"nums": [2,7], "target": 9}''')

# Call with unpacked arguments
result = solution.twoSum(**input_data)

# Serialize to JSON
print(json.dumps(result))
```

**C++** - Generates parameter parsing and serialization:
```cpp
// Parse parameters based on signature
vector<int> nums = SimpleJSON::parseIntArray(input["nums"]);
int target = SimpleJSON::parseInt(input["target"]);

// Call method
auto result = solution.twoSum(nums, target);

// Serialize output
cout << toJSON(result) << endl;
```

**Java** - Uses Gson for JSON handling:
```java
// Parse parameters
int[] nums = gson.fromJson(inputData.get("nums"), int[].class);
int target = inputData.get("target").getAsInt();

// Call method
int[] result = solution.twoSum(nums, target);

// Serialize output
System.out.println(gson.toJson(result));
```

### Supported Types

The solution automatically handles:

**Primitive Types:**
- `int`, `bool`, `string`

**Array/Vector Types:**
- `int[]`, `vector<int>`, `List[int]`
- `String[]`, `vector<string>`, `List[str]`

**Adding New Types:**
Simply add parsing/serialization logic to the helper functions:
- Python: JSON handles most types automatically
- C++: Add `parseXXX()` and `toJSON<XXX>()` template specializations
- Java: Add Gson type adapters if needed

### Benefits

1. **Scalable**: Works with any problem that uses supported types
2. **Maintainable**: One wrapper generator per language, not per problem
3. **Extensible**: Easy to add new types by extending parser/serializer
4. **Reliable**: Uses actual method signatures from templates
5. **Universal**: JSON-based I/O works across all languages

### Example Flow

```
Problem: Two Sum
Template: vector<int> twoSum(vector<int>& nums, int target)

1. Extract signature:
   - methodName: "twoSum"
   - returnType: "vector<int>"
   - parameters: [{name: "nums", type: "vector<int>"}, {name: "target", type: "int"}]

2. Generate wrapper:
   - Parse nums as vector<int>
   - Parse target as int
   - Call solution.twoSum(nums, target)
   - Serialize result as JSON array

3. Execute:
   Input:  {"nums": [2,7,11,15], "target": 9}
   Output: [0,1]
```

### Future Enhancements

To support even more types:
1. Add parsers for `vector<vector<int>>`, `TreeNode*`, `ListNode*`
2. Create custom serializers for complex data structures
3. Use reflection/introspection where available (Python, Java)
4. Consider using external JSON libraries for C++ (nlohmann/json)

### Key Files

- `src/codeRunner.ts` - Main execution logic with signature extraction
- `extractMethodSignature()` - Parses method signatures
- `createPythonWrapper()` - Generates Python wrapper
- `createJavaWrapper()` - Generates Java wrapper  
- `createCppWrapper()` - Generates C++ wrapper

## Testing

The solution now works with:
- ✅ Two Sum (vector<int> return, vector<int> + int params)
- ✅ Valid Parentheses (bool return, string param)
- ✅ Any problem using supported types

No code changes needed when adding new problems with existing types!
