// Curated, original micro-lessons: definition, concrete example, and a visual relationship.
const content={
cn:`Computer network|Connected devices that exchange data using agreed rules.|A college connects lab computers to share files.|Lab PC > Campus network > File server
LAN|A network covering a limited area such as a building or campus.|Computers in one lab share a printer over the LAN.|Lab PC > LAN switch > Printer
WAN|A network linking locations across a large geographic area.|A bank connects branches in different cities.|Salem branch > WAN > Chennai branch
PAN|A short-range network centered on a person's devices.|Bluetooth links your phone and earbuds.|Phone > Bluetooth > Earbuds
MAN|A network spanning a metropolitan area.|A city connects municipal offices with fibre.|City office > Metro network > City office
Network topology|The physical or logical arrangement of network connections.|A lab uses a star layout with one central switch.|Computer > Central switch > Computer
OSI model|A seven-layer model for describing network communication responsibilities.|An engineer separates an application problem from a cable problem.|Application > Transport > Physical
TCP/IP model|A practical layered model used to describe Internet protocols.|A browser uses HTTP over TCP over IP.|HTTP > TCP > IP
MAC address|A link-layer address used to identify an interface within local network delivery.|A switch forwards a frame toward a printer's interface.|Frame > MAC lookup > Printer
IP address|A logical address used to identify an interface for IP routing.|Your laptop receives an IP address on campus Wi-Fi.|Laptop > IP network > Server
IPv4|An IP version using 32-bit addresses.|A private lab address might be 192.168.1.20.|32-bit address > Router > Destination
IPv6|An IP version using 128-bit addresses.|An Internet provider assigns IPv6 addresses to subscribers.|128-bit address > Router > Destination
Subnet mask|A value that separates the network portion from the host portion of an IPv4 address.|A /24 network leaves eight address bits for hosts.|IPv4 address > Mask > Network prefix
Subnetting|Dividing an address space into smaller logical networks.|A college separates library and laboratory networks.|Campus prefix > Subnets > Departments
Router|A device that forwards IP packets between networks.|Your home router forwards traffic toward your Internet provider.|Home network > Router > Provider
Switch|A device that commonly forwards Ethernet frames using MAC addresses.|A switch connects twenty computers in a lab.|Source MAC > Switch table > Destination port
Hub|A basic device that repeats incoming signals to other ports.|An old Ethernet hub shares traffic across attached devices.|Signal > Hub > All other ports
Gateway|A network entry point or system used to reach another network or translate communication.|A laptop sends off-subnet traffic to its default gateway.|Laptop > Default gateway > Other network
Access point|A device that connects wireless clients to a local network.|Students join the library Wi-Fi through an access point.|Phone > Wi-Fi access point > LAN
Ethernet|A family of technologies commonly used for wired local networks.|A desktop connects to a switch with an Ethernet cable.|Desktop > Ethernet cable > Switch
Wi-Fi|Wireless local networking based on IEEE 802.11 technologies.|A student connects a tablet without an Ethernet cable.|Tablet > Radio link > Access point
Bandwidth|The data-carrying capacity of a link, commonly measured in bits per second.|A 100 Mbps link has a lower nominal capacity than a 1 Gbps link.|Data source > Link capacity > Receiver
Throughput|The rate of data actually delivered during a period.|A busy Wi-Fi connection delivers less than its advertised maximum.|Sent data > Real conditions > Delivered data
Latency|The time taken for data to travel through a communication path.|A distant game server makes actions feel delayed.|Send > Travel time > Receive
Packet switching|Dividing data into packets that share network links.|A video call and a download use the same Internet connection.|Data > Packets > Shared links
TCP|A transport protocol providing a reliable, ordered byte stream.|A file download needs all bytes in the correct order.|Sender > Reliable stream > Receiver
UDP|A transport protocol sending datagrams without built-in delivery or ordering guarantees.|A live game may prefer timely updates over retransmitting old ones.|Sender > Datagram > Receiver
Port number|A number used by transport protocols to identify application endpoints.|A web server commonly accepts HTTPS connections on port 443.|IP address > Port 443 > Web service
TCP handshake|The connection setup exchange using SYN, SYN-ACK and ACK.|A browser establishes TCP before exchanging HTTP data.|SYN > SYN-ACK > ACK
Flow control|A mechanism preventing a sender from overwhelming a receiver.|A receiver advertises how much buffer space it can accept.|Sender > Receive window > Receiver
Congestion control|Adjusting transmission to reduce overload in a network.|TCP reduces sending pressure when it detects congestion.|Sender rate > Network load > Rate adjustment
DNS|A distributed naming system that maps names to records such as IP addresses.|A browser looks up the address for a college website.|Domain name > DNS lookup > IP address
DHCP|A protocol that automatically supplies network configuration to clients.|A new laptop receives an IP address and gateway on joining Wi-Fi.|Client > DHCP server > Configuration
ARP|A protocol used in IPv4 networks to find a local link-layer address for an IP address.|A laptop discovers its gateway's MAC address.|IPv4 address > ARP request > MAC address
HTTP|An application protocol for exchanging web requests and responses.|A browser requests a placement notice from a web server.|Request > Web server > Response
HTTPS|HTTP protected with TLS to secure data in transit.|A login form sends credentials over an encrypted connection.|HTTP data > TLS > Secure transport
TLS|A protocol providing encryption, integrity and peer authentication for network communication.|A browser validates a server certificate before sending private data.|Handshake > Encryption > Protected data
URL|An address specifying a resource and how to access it.|https://college.example/notices identifies a notices page.|Scheme > Host > Resource path
HTTP status codes|Numbers indicating the outcome of HTTP requests.|404 reports a missing resource; 200 usually indicates success.|Request > Status code > Client action
FTP|An application protocol designed for file transfer; basic FTP is not encrypted.|A legacy server exchanges files using FTP.|File client > FTP session > File server
SMTP|A protocol for sending and relaying email.|A mail application submits an outgoing message to a mail server.|Sender > SMTP server > Recipient server
IMAP|A protocol for accessing and synchronizing mail stored on a server.|Reading mail on a phone updates its read state on another device.|Phone > Mail server > Laptop
NAT|Translation between address spaces, often allowing private hosts to share public addressing.|Several home devices access the Internet through one router.|Private addresses > NAT > Public address
Firewall|A system that allows or blocks traffic according to rules.|A college blocks unwanted incoming connections to its servers.|Incoming traffic > Rules > Allow or deny
VPN|A protected tunnel connecting a device or network across another network.|A staff member securely accesses a campus network from home.|Remote laptop > Tunnel > Campus network
Proxy|An intermediary that forwards requests on behalf of a client.|A campus proxy applies access policies to web requests.|Client > Proxy > Website
Load balancer|A system distributing requests across multiple servers.|A placement portal shares traffic between two application servers.|Requests > Load balancer > Server pool
CDN|A distributed network that serves cached content near users.|Students download a handbook from a nearby cache.|Student > Edge cache > Origin server
ICMP|A protocol used for IP control and diagnostic messages.|The ping utility commonly uses ICMP echo messages.|Echo request > Destination > Echo reply
Network troubleshooting|A systematic process of checking connection, addressing, name resolution and application behavior.|Check Wi-Fi, then IP configuration, then DNS when a site will not open.|Connection > Address and DNS > Application`,
cc:`Cloud computing|On-demand access to shared computing resources delivered as a service.|A college rents computing capacity instead of buying every server.|Request > Cloud resources > Application
On-demand provisioning|Creating resources when they are needed through self-service tools.|A developer starts a virtual machine for a short test.|Request > Provision > Use
Resource pooling|Sharing provider resources among customers with logical isolation.|Multiple customers use a provider's server fleet.|Customers > Shared pool > Isolated workloads
Measured service|Monitoring and accounting for resource usage.|A team pays according to the storage or compute it consumes.|Usage > Measurement > Bill
IaaS|A service model providing infrastructure while the customer manages operating systems and applications.|A team installs Linux and Express on a rented virtual machine.|Provider hardware > Customer OS > Customer app
PaaS|A service model managing infrastructure and runtime while developers deploy application code.|A student deploys code without maintaining the host OS.|Managed platform > Application code > Web service
SaaS|A complete application delivered to users as a service.|A college subscribes to an online email application.|Provider app > Internet > User
Public cloud|Cloud infrastructure offered to multiple customers by a provider.|A startup rents resources from a public cloud provider.|Provider > Customer accounts > Workloads
Private cloud|Cloud infrastructure operated for a single organization.|A company runs an internal cloud for its own teams.|Organization > Private resources > Teams
Hybrid cloud|An architecture connecting private infrastructure and public cloud resources.|A college keeps sensitive records on premises and hosts public pages in the cloud.|Private systems > Connection > Public cloud
Multi-cloud|Using services from more than one cloud provider.|A company hosts an app with one provider and backups with another.|Workload > Provider A > Provider B
Virtualization|Creating virtual versions of computing resources on physical hardware.|One physical server hosts several isolated virtual machines.|Physical host > Hypervisor > Virtual machines
Hypervisor|Software that creates and manages virtual machines.|A hypervisor assigns memory and CPU time to guest systems.|Hardware > Hypervisor > Guest OS
Virtual machine|A software-defined computer with its own guest operating system.|Separate virtual machines run Linux and Windows on one host.|Virtual hardware > Guest OS > Application
Container|An isolated process environment that typically shares the host kernel.|An Express application runs with its dependencies in a container.|Host kernel > Container > App process
Container image|A packaged template used to create containers.|A team builds an image containing its application and runtime.|Source > Image > Container
Container registry|A service that stores and distributes container images.|A deployment pulls a versioned application image from a registry.|Build > Registry > Deployment
Orchestration|Automating deployment and management of distributed workloads.|An orchestration system restarts a failed application container.|Desired state > Controller > Workloads
Kubernetes|An orchestration platform for managing containerized workloads.|A team runs replicas of an API and replaces failed pods.|Cluster > Pods > Service
Serverless computing|Running code with provider-managed infrastructure and automatic resource allocation.|A function creates a thumbnail when a file is uploaded.|Event > Managed function > Result
Function as a service|An execution model that invokes small functions in response to events or requests.|An upload event triggers a resume-processing function.|Upload event > Function > Parsed result
Region|A geographic area containing a cloud provider's infrastructure locations.|A team chooses a region near its users.|Users > Chosen region > Resources
Availability zone|An isolated infrastructure location within a region, designed to reduce shared failure risk.|An app deploys across two zones for resilience.|Region > Zone A > Zone B
Horizontal scaling|Increasing capacity by adding more instances.|A portal adds application servers during placement registrations.|One instance > Add replicas > More capacity
Vertical scaling|Increasing the resources of an existing instance.|A database VM receives more RAM.|Existing VM > More resources > Larger VM
Autoscaling|Adjusting resource count or capacity in response to demand or schedules.|A service adds replicas when request volume rises.|Metric > Scaling rule > Capacity
Elasticity|The ability to expand and contract resources as demand changes.|Extra exam servers are removed when the event ends.|Demand rises > Expand > Contract
Load balancing|Distributing incoming traffic across available service instances.|A portal shares requests among three API instances.|Users > Balancer > API replicas
Object storage|Storage that manages data as objects with identifiers and metadata.|Resume PDFs are stored in a private object bucket.|PDF > Object key > Bucket
Block storage|Storage presented as addressable blocks, commonly used as disks.|A virtual machine uses a block volume for its database files.|VM > Block volume > Data blocks
File storage|Storage exposing a shared file and directory structure.|Several workers access a shared file system.|Workers > File share > Directories
Managed database|A database service where the provider handles defined operational tasks.|A team uses automated database backups and patching from its provider.|Application > Managed database > Data
Replication|Maintaining copies of data across systems.|A database replica can improve availability if the primary fails.|Primary > Replication > Replica
Backup|A recoverable copy of data retained separately from live working data.|A college restores yesterday's backup after accidental deletion.|Live data > Backup copy > Restore
Disaster recovery|Plans and processes for restoring services after a major disruption.|A team restores the portal in another region after an outage.|Disruption > Recovery plan > Restored service
RPO|Recovery point objective: the maximum acceptable data loss measured in time.|An RPO of one hour means losing more than one hour of changes is unacceptable.|Last recoverable point > Data gap > Incident
RTO|Recovery time objective: the target maximum time to restore service.|A portal aims to recover within two hours.|Incident > Recovery work > Service restored
High availability|Designing a service to remain accessible despite component failures.|Multiple application instances avoid a single server outage stopping the portal.|Redundant instances > Failover > Available service
Fault tolerance|Continuing correct operation despite specified component failures.|A redundant system continues serving after one component fails.|Component failure > Redundancy > Continued service
IAM|Identity and access management controls who can access resources and what they may do.|A staff account can view reports but cannot delete the database.|Identity > Permissions > Resource
Least privilege|Granting only the permissions needed for a task.|A reporting service receives read-only database access.|Task > Minimum permission > Resource
MFA|Authentication requiring factors from more than one category.|A coordinator uses a password and a security key.|Password > Second factor > Login
Encryption at rest|Protecting stored data by encoding it with cryptographic keys.|A storage service encrypts saved resume documents.|Document > Encryption > Stored ciphertext
Encryption in transit|Protecting data while it travels between systems.|TLS protects a student's upload on its way to the API.|Browser > Encrypted connection > API
Secret management|Secure storage, access and rotation of credentials and sensitive configuration.|An AI API key stays in a server-side secret store.|Service identity > Secret store > Credential
Monitoring|Collecting measurements and signals to understand system behavior.|An alert fires when API error rates exceed a threshold.|Metrics > Rule > Alert
Logging|Recording discrete events from applications or infrastructure.|An API log records a failed request without exposing passwords.|Application event > Log entry > Investigation
Infrastructure as code|Managing infrastructure with versioned machine-readable configuration.|A team reviews a configuration change before creating servers.|Configuration > Review > Provision
Shared responsibility|The division of security and operational duties between provider and customer.|A managed database provider patches infrastructure while the customer controls access.|Provider duties > Shared boundary > Customer duties
Cost optimization|Reducing unnecessary spending while meeting system requirements.|A team removes idle VMs and sets billing alerts.|Usage review > Right-size > Budget control`,
oops:`Class|A definition describing the state and behavior of a type of object.|A Student class describes student details and actions.|Class > Create object > Student instance
Object|An instance with its own identity and state and access to defined behavior.|Two Student objects store different register numbers.|Class > Object A > Object B
Attribute|A named piece of state associated with an object or class.|A Student object stores a name attribute.|Object > Attribute > Value
Method|A function associated with a type or object that describes behavior.|An account exposes a withdraw method.|Object > Method call > Behavior
Encapsulation|Bundling state and behavior while controlling access to internal details.|An account validates deposits instead of exposing balance edits.|Private state > Public method > Valid update
Abstraction|Exposing essential behavior while hiding implementation details.|A payment interface hides the gateway's network calls.|Client > Interface > Hidden implementation
Inheritance|Defining a type using or extending behavior from a base type.|A SavingsAccount specializes an Account.|Base type > Derived type > Special behavior
Polymorphism|Using a common interface with different implementations.|Email and SMS objects both implement send.|Shared interface > Email sender > SMS sender
Constructor|Initialization logic used when creating an object.|A new Account validates its initial balance.|Creation > Constructor > Valid object
Destructor|Cleanup logic associated with an object's destruction in languages that support it.|A C++ object releases a file handle in its destructor.|Object lifetime > Destruction > Resource release
Access modifier|A language mechanism controlling visibility of members.|A Java private field cannot be directly accessed by unrelated code.|Member > Access rule > Caller
Public member|A member exposed to code allowed to access its enclosing type.|A public deposit method is part of an account API.|Caller > Public method > Object
Private member|A member restricted by a language's private-access rules.|An account keeps its balance field private.|Caller > Public API > Private state
Protected member|A member with restricted access typically including derived classes, with language-specific rules.|A subclass accesses a protected helper in its base class.|Base member > Access rules > Subclass
Instance variable|State belonging to an individual object.|Each student object has its own name.|Object A state > Separate storage > Object B state
Static variable|State associated with a class rather than individual instances.|A Java class tracks a shared count of created objects.|Class > Shared counter > Instances
Instance method|Behavior invoked for a specific object and able to use its instance state.|A student object returns its own display name.|Object > Instance method > Object state
Static method|A method associated with a class rather than an individual instance.|A Java utility class exposes a static conversion method.|Class > Static method > Result
Method overloading|Using the same method name with different parameter lists in languages supporting it.|Java defines print(int) and print(String).|Method name > Parameter types > Selected overload
Method overriding|Providing a subtype implementation of an inherited overridable method.|A Java subclass overrides a base render method.|Base contract > Override > Subclass behavior
Dynamic dispatch|Selecting an overridden method using the runtime object type.|A base reference holding a child object calls the child's override.|Base reference > Runtime type > Override
Compile-time binding|Resolving a call or operation during compilation when language rules permit.|Java overload selection uses declared argument types.|Declared types > Compiler > Selected signature
Interface|A contract specifying capabilities without requiring one shared implementation.|A storage interface supports both local and cloud storage.|Contract > Local storage > Cloud storage
Abstract class|A class intended as a base that cannot be directly instantiated under its language rules.|A Java abstract Shape defines shared state and an abstract area method.|Abstract base > Concrete subtype > Object
Abstract method|A method declaration requiring an implementation in a concrete subtype.|Each concrete Shape implements area.|Required method > Subtype > Implementation
Concrete class|A fully implementable type that can be instantiated under its language rules.|A Circle class provides all required Shape methods.|Concrete class > Constructor > Object
Composition|A relationship where an object owns components with closely related lifetimes.|A document owns its internal page objects.|Whole > Owned parts > Shared lifetime
Aggregation|A relationship grouping objects that can exist independently of the group.|A team contains players who exist independently of that team.|Group > Members > Independent objects
Association|A relationship in which objects know about or interact with each other.|A Teacher object refers to Student objects.|Teacher > Relationship > Student
Is-a relationship|A subtype relationship in which the derived type is intended to substitute for the base.|A SavingsAccount is an Account.|Subtype > Is-a > Base type
Has-a relationship|An object relationship representing contained or referenced components.|A Car has an Engine.|Car > Has-a > Engine
Single inheritance|A class inheriting from one direct base class.|A Java Manager extends Employee.|Base > Derived class > Object
Multilevel inheritance|An inheritance chain with more than one level.|A specialized account extends a savings account that extends Account.|Account > Savings > Specialized savings
Hierarchical inheritance|Multiple derived classes sharing a common base.|Circle and Rectangle extend Shape.|Shape > Circle > Rectangle
Multiple inheritance|Inheriting from more than one base class where the language supports it.|C++ can derive a class from two bases; Java classes cannot.|Base A > Derived type > Base B
Diamond problem|Ambiguity that can arise when inheritance reaches the same ancestor through multiple paths.|Two C++ base branches both inherit from one common ancestor.|Common ancestor > Two branches > Derived class
Method resolution order|The language-defined order used to find inherited members.|Python uses its MRO when several bases define a method.|Object type > MRO > Chosen method
Super reference|A mechanism for accessing base-class behavior under language rules.|A Java constructor uses super to initialize its base.|Subclass > Super call > Base behavior
This reference|A language mechanism referring to the current instance.|A Java method uses this.name to distinguish a field from a parameter.|Current method > This > Current object
Immutability|A property where an object's observable state cannot change after creation.|A Java String value is immutable.|Creation > Fixed value > Read access
Object identity|The notion of being the same object rather than merely having equal content.|Two students with equal names may still be different objects.|Object A > Identity check > Object B
Object equality|A definition of whether objects are considered equivalent by value or semantics.|Two money objects can be equal when currency and amount match.|Values > Equality rule > Equal or unequal
Shallow copy|A copy that duplicates the outer structure while retaining references to nested objects.|Two copied lists still reference the same nested item.|Outer copy > Shared reference > Nested item
Deep copy|A copy that also duplicates nested mutable structures according to defined rules.|An edited copied document no longer changes the original document's nested content.|Original graph > Deep copy > Independent graph
Dependency injection|Supplying an object's dependencies from outside rather than constructing them internally.|A report service receives a fake mail sender during tests.|Caller > Inject dependency > Service
Single responsibility|Giving a module one coherent responsibility and reason to change.|A report renderer does not also manage login authentication.|Module > One responsibility > Clear boundary
Open-closed principle|Designing modules to support extension without repeatedly modifying stable core logic.|A new payment implementation plugs into an existing interface.|Stable contract > Extension > New behavior
Liskov substitution|Requiring subtypes to preserve the behavioral expectations of the base type.|A read-write collection subtype should not unexpectedly reject supported writes.|Base promise > Subtype > Preserved behavior
Interface segregation|Keeping interfaces focused so clients do not depend on unused capabilities.|A read-only client uses a reader interface without delete methods.|Client needs > Focused interface > Implementation
Dependency inversion|Depending on abstractions rather than coupling high-level policy to concrete low-level details.|A notification workflow depends on Sender, not one vendor SDK.|Policy > Abstraction > Implementation`,
os:`Operating system|System software that manages hardware resources and provides services to programs.|Windows or Linux coordinates files, memory and running apps.|Applications > Operating system > Hardware
Kernel|The privileged core of an operating system managing essential resources.|The kernel schedules processes and handles device access.|Program request > Kernel > Hardware
User mode|A restricted execution mode used for ordinary application code.|A text editor cannot directly modify arbitrary kernel memory.|Application > Restricted execution > System call
Kernel mode|A privileged execution mode used for trusted OS operations.|A device driver accesses hardware through kernel facilities.|Privileged code > Hardware access > Result
System call|A controlled request from a program to an operating-system service.|A program asks the OS to open a file.|Application > System call > Kernel service
Program|Stored instructions that can be executed.|A browser executable sits on disk before it is launched.|Stored instructions > Launch > Execution
Process|A running program instance with its own execution context and resources.|A launched browser uses processes to perform work.|Program > Running process > Resources
Thread|A unit of execution within a process that shares process resources with other threads.|A UI thread stays responsive while another thread performs work.|Process > Thread A > Thread B
Process state|A classification such as ready, running or blocked describing execution status.|A process waiting for disk input is blocked.|Ready > Running > Blocked
Process control block|An OS data structure storing information needed to manage a process.|The OS records registers and scheduling state for a process.|Process ID > Saved context > Scheduler
Context switch|Saving one execution context and restoring another.|The CPU switches from a browser thread to an editor thread.|Save context > Scheduler > Restore context
Scheduler|An OS component choosing which ready work runs next.|Several ready processes compete for one CPU core.|Ready queue > Scheduler > CPU
FCFS scheduling|Scheduling jobs in first-come, first-served order.|A short job waits behind an earlier long job.|Arrival order > Queue > Execution
Shortest job first|Scheduling by the smallest next CPU burst when that duration is known or estimated.|A scheduler prioritizes a short computation over a long one.|Burst estimates > Shortest first > CPU
Round robin|Scheduling ready tasks cyclically with a time quantum.|Interactive tasks each receive a small turn on the CPU.|Ready queue > Time quantum > Next task
Priority scheduling|Choosing work according to assigned priority.|A high-priority system task runs before lower-priority work.|Tasks > Priority rule > Selected task
Preemption|Interrupting a running task so another can run.|A timer interrupt ends a task's time slice.|Running task > Interrupt > Another task
Waiting time|Time a process spends ready but waiting for CPU service.|A ready job waits five milliseconds before running.|Ready arrival > Queue wait > CPU start
Turnaround time|Elapsed time from job arrival to completion.|A job arriving at 2 and finishing at 12 has turnaround time 10.|Arrival > Processing and waiting > Completion
Response time|Time from a request or arrival until the first response or first CPU service, depending on the context.|An interactive job waits briefly before its first execution.|Arrival > First service > Response
Starvation|Indefinite postponement of work because other work keeps being favored.|Low-priority jobs never run under constant high-priority load.|Low priority > Repeated delay > No service
Aging|Gradually increasing waiting work's priority to reduce starvation.|An old queued job eventually gains enough priority to run.|Long wait > Priority increase > Service
Concurrency|Multiple tasks making progress over overlapping periods.|One core interleaves a download task and an editor task.|Task A > Interleaving > Task B
Parallelism|Multiple tasks executing at the same time on separate processing resources.|Two CPU cores process separate images simultaneously.|Core A > Simultaneous work > Core B
Interprocess communication|Mechanisms enabling processes to exchange data or signals.|A browser process sends work to a helper process.|Process A > IPC channel > Process B
Pipe|A channel commonly carrying a byte stream between processes.|A shell connects one command's output to another's input.|Command A > Pipe > Command B
Shared memory|A memory region accessible to more than one process.|Two processes exchange data through a shared buffer.|Process A > Shared buffer > Process B
Message passing|Communication by sending and receiving discrete messages.|A worker receives a task message from a coordinator.|Sender > Message queue > Receiver
Race condition|Behavior depending on the timing of unsafely coordinated operations.|Two threads overwrite each other's counter updates.|Concurrent reads > Conflicting writes > Wrong result
Critical section|Code accessing shared state that requires controlled concurrent access.|Updating a shared account balance needs coordination.|Enter > Shared update > Exit
Mutex|A mutual-exclusion mechanism allowing one owner into a protected section at a time.|One thread updates a shared balance while others wait.|Acquire > Protected work > Release
Semaphore|A synchronization mechanism using a counter to control access or signal events.|A semaphore limits access to three available connections.|Available permits > Acquire > Release
Deadlock|A state where participants wait for resources held by each other and cannot progress.|Two tasks each hold one lock and wait for the other.|Task A waits > Circular dependency > Task B waits
Deadlock prevention|Rules that make at least one necessary deadlock condition impossible.|All threads acquire locks in one fixed order.|Lock ordering > No circular wait > Progress
Memory management|Allocating, tracking and protecting memory used by programs.|The OS gives separate programs controlled address spaces.|Memory request > OS allocation > Address space
Virtual memory|An abstraction providing virtual address spaces mapped to physical memory and sometimes backing storage.|A process uses virtual addresses rather than raw physical locations.|Virtual address > Translation > Physical memory
Paging|Dividing virtual memory into fixed-size pages mapped to physical frames.|A process's pages occupy noncontiguous RAM frames.|Virtual pages > Page table > Frames
Page table|A structure mapping virtual pages to physical frames and associated permissions.|The OS looks up the frame for a virtual page.|Page number > Table entry > Frame
TLB|A cache of recent address translations used to speed memory access.|A repeated virtual-page lookup finds a cached translation.|Virtual page > TLB > Frame
Page fault|An exception raised when a page access cannot be completed with the current mapping or permissions.|The OS may load a missing page from backing storage.|Page access > Fault handler > Mapping update
Page replacement|Choosing a page to evict when a new page needs a frame.|An OS evicts a page to make room for another.|Full frames > Victim choice > New page
FIFO replacement|A page-replacement policy that evicts the oldest loaded page.|The first page admitted is the next to be replaced.|Load order > Oldest page > Eviction
LRU replacement|A policy that evicts the page least recently used, or an approximation of that rule.|A long-unused page is chosen over a recently accessed page.|Usage history > Least recent > Eviction
Thrashing|Excessive paging that leaves little time for useful computation.|Too many active memory demands cause constant page swapping.|Memory pressure > Frequent faults > Low progress
Fragmentation|Memory wasted due to allocation granularity or unusable gaps.|A fixed-size allocation leaves unused space inside its block.|Allocation > Unused space > Waste
File system|A method and data structures for organizing persistent files and directories.|A student stores resumes in named folders.|Directory > File metadata > Data blocks
File permissions|Rules controlling operations such as reading, writing and executing files.|A student can read a guide but cannot edit a protected system file.|User > Permission check > File operation
Device driver|Software translating OS requests into operations for a device.|A printer driver sends commands understood by a printer.|OS request > Driver > Device
Interrupt|A signal causing the processor to handle an event using a defined handler.|A network device notifies the CPU that data arrived.|Device event > Interrupt handler > Processing
Booting|The startup process that loads and initializes the operating system.|A powered-on laptop loads its bootloader and kernel.|Firmware > Bootloader > Kernel`,
sql:`Relational database|A database organizing data into related tables with defined structure and constraints.|A college stores students and offers in separate linked tables.|Students > Relationship > Offers
Table|A named collection of rows with defined columns.|The students table stores one row per student.|Table > Rows > Columns
Row|A single record in a relational table.|One row stores Ananya's student details.|Table > One row > Student record
Column|A named field with a defined type or domain in a table.|The cgpa column stores a student's CGPA value.|Record > Column > Value
Data type|A rule describing the kind of values a column accepts.|An INTEGER identifier differs from a TEXT name.|Column > Type rule > Stored value
Primary key|A constraint uniquely identifying each row and disallowing NULL in its key values.|A student ID identifies one student record.|Student ID > Unique key > Row
Foreign key|A constraint relating values to a referenced key in another or the same table.|An offer's student_id references a student.|Offer key > Reference > Student key
Unique constraint|A constraint preventing duplicate non-NULL key values, with NULL behavior depending on the database.|A college prevents two students from using one registration number.|New value > Uniqueness check > Accept or reject
Not-null constraint|A rule requiring a column to contain a non-NULL value.|Every student must have a name.|Insert > Required field > Valid row
Check constraint|A rule requiring row values to satisfy a specified condition.|A constraint restricts CGPA to a valid range.|Input > CHECK rule > Accepted row
CREATE TABLE|A statement defining a new table and its columns or constraints.|Create a practice table before inserting sample students.|Definition > CREATE TABLE > New table
ALTER TABLE|A statement changing a table's definition, with supported operations varying by database.|Add a phone column to an existing students table.|Existing table > ALTER > New schema
DROP TABLE|A statement removing a table definition and its data.|Remove an obsolete temporary practice table.|Table > DROP > Table removed
INSERT|A statement adding rows to a table.|Add a newly registered student.|Values > INSERT > New row
SELECT|A statement retrieving data through a query.|List student names from the students table.|Table > SELECT > Result rows
WHERE|A clause filtering individual rows by a condition.|Select students whose CGPA is at least seven.|Rows > Condition > Matching rows
UPDATE|A statement changing existing row values.|Correct a student's CGPA using a precise WHERE condition.|Target rows > UPDATE > Changed values
DELETE|A statement removing rows, optionally restricted by a condition.|Delete one obsolete practice record by its ID.|Table > DELETE condition > Remaining rows
ORDER BY|A clause defining the requested ordering of query results.|Sort students by CGPA descending and then name.|Result rows > Sort keys > Ordered rows
DISTINCT|A modifier removing duplicate result rows.|List each department once.|Repeated values > DISTINCT > Unique results
INNER JOIN|A join returning matching combinations of rows from both inputs.|List students who have matching offer records.|Students > Matching keys > Offers
LEFT JOIN|A join preserving every left-side row and adding matching right-side values when present.|List all students, including those with no offers.|All students > Optional match > Offer or NULL
RIGHT JOIN|A join preserving every right-side row and adding matching left-side values.|Preserve all departments even when no student matches.|Optional students > Join > All departments
FULL OUTER JOIN|A join preserving matches and unmatched rows from both sides.|Compare two rosters without losing unmatched entries.|Roster A > All matches and gaps > Roster B
CROSS JOIN|A join producing every combination of rows from both inputs.|Create all combinations of rooms and interview time slots.|Rooms > Every combination > Time slots
Self join|Joining a table to another reference to itself.|Link employees to their managers in one employees table.|Employee row > Same table > Manager row
GROUP BY|A clause grouping rows so aggregate values can be calculated per group.|Count students in each department.|Rows > Department groups > Counts
HAVING|A clause filtering groups after aggregation.|Keep departments with more than ten students.|Groups > Aggregate condition > Retained groups
COUNT|An aggregate counting rows or non-NULL expression values depending on its argument.|COUNT(*) counts all students in a result.|Rows > COUNT > Number
SUM|An aggregate adding non-NULL numeric values.|Add all recorded offer salaries.|Numeric values > SUM > Total
AVG|An aggregate computing the mean of non-NULL values.|Find average student CGPA.|Numeric values > AVG > Mean
MIN and MAX|Aggregates finding the smallest or largest non-NULL values.|Find the highest CGPA in a department.|Values > Compare > Extreme value
LIKE|A pattern-matching operator commonly using percent and underscore wildcards.|Find names beginning with A using LIKE 'A%'.|Text > Pattern > Match
IN|An operator testing membership in a value list or subquery result.|Select students in CSE or IT.|Value > Allowed set > Membership
BETWEEN|An inclusive range test for comparable values.|Select CGPAs between seven and eight inclusive.|Value > Lower and upper bounds > Match
IS NULL|A predicate testing whether a value is NULL.|Find students with missing phone information.|Value > NULL test > True or false
AND and OR|Logical operators combining conditions with different truth rules.|Require both CGPA eligibility and zero backlogs.|Condition A > Logical operator > Condition B
Aliases|Temporary names assigned to tables or output expressions in a query.|Use s for students to make a join easier to read.|Original name > Alias > Query reference
Subquery|A query nested within another SQL statement.|Find students whose CGPA exceeds the overall average.|Inner query > Result > Outer query
EXISTS|A predicate testing whether a subquery returns at least one row.|Find students who have at least one offer.|Student > Related subquery > Row exists
UNION|An operation combining compatible query results and removing duplicate rows.|Combine two student lists without duplicate result rows.|Result A > UNION > Result B
UNION ALL|An operation combining compatible query results while retaining duplicates.|Merge event attendance rows including repeated entries.|Result A > Append all > Result B
Index|A data structure that can speed selected lookups at a storage and write-maintenance cost.|An index helps find a student by registration number.|Search key > Index > Matching row
View|A named query exposed like a table, usually without storing its result directly.|A view exposes only public student fields.|Base tables > Saved query > View
Transaction|A group of database operations treated as one logical unit.|Transfer funds with coordinated debit and credit operations.|Begin > Related operations > Commit or rollback
COMMIT|A statement completing a transaction and making its changes durable according to database guarantees.|Save both sides of a successful transfer.|Transaction > COMMIT > Saved changes
ROLLBACK|A statement undoing uncommitted transaction changes.|Cancel a transfer if its second operation fails.|Transaction > ROLLBACK > Earlier state
ACID|Atomicity, consistency, isolation and durability: properties describing transaction guarantees.|A transfer should not leave only its debit applied.|Atomic changes > Isolation > Durable result
Normalization|Organizing relations to reduce redundancy and undesirable update anomalies.|Store department details once rather than repeating them for every student.|Repeated data > Decomposition > Related tables
Window function|A calculation across related rows that retains individual output rows.|Rank students within each department without collapsing student rows.|Partition > Window calculation > Per-row result`
};
export const conceptLessons=Object.entries(content).flatMap(([domain,source])=>source.split('\n').map((line,index)=>{const[title,concept,example,diagram]=line.split('|');return {id:`${domain}-essential-${index+1}`,domain,title,concept,example,diagram:diagram.split(' > '),minutes:5,level:index<15?'Foundation':index<35?'Core':'Interview ready',order:index+1,pitfall:'Explain the idea in your own words, then connect it to the example. Similar terms are not always interchangeable.'}}));
export function conceptChoices(domain,index,set=1){const pool=conceptLessons.filter(t=>t.domain===domain);const lesson=pool[index%pool.length];const others=[7,17,29].map(n=>pool[(index+n)%pool.length].title);const shift=(index+set)%4;const options=[lesson.title,...others];for(let i=0;i<shift;i++)options.push(options.shift());return {id:`v4:${domain}:${set}:${index}`,domain,index,kind:'mcq',title:`Concept check ${index+1}`,tag:lesson.level,lessonId:lesson.id,prompt:(index+set)%2?`Which concept best matches this definition?\n${lesson.concept}`:`Which concept is illustrated by this situation?\n${lesson.example}`,options,answer:options.indexOf(lesson.title),explain:lesson.concept+' Example: '+lesson.example,difficulty:lesson.level};}
